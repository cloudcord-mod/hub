import { CloudSky } from "./CloudSky";
import AddonsHero, { CatalogFilters, PixelLabel } from "@core/ui/components/AddonsHero";
import { CardWrapper } from "@core/ui/components/AddonCard";
import { findAssetId } from "@lib/api/assets";
import { settings } from "@lib/api/settings";
import { dismissAlert, openAlert } from "@lib/ui/alerts";
import { showSheet } from "@lib/ui/sheets";
import isValidHttpUrl from "@lib/utils/isValidHttpUrl";
import { lazyDestructure, proxyLazy } from "@lib/utils/lazy";
import { findByProps } from "@metro";
import { clipboard, NavigationNative } from "@metro/common";
import { AlertActionButton, AlertModal, Button, FlashList, IconButton, Stack, Text, TextInput, useSafeAreaInsets } from "@metro/common/components";
import { ErrorBoundary, Search } from "@ui/components";
import { isNotNil } from "es-toolkit";
import fuzzysort from "fuzzysort";
import { ComponentType, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";

const { showSimpleActionSheet, hideActionSheet } = lazyDestructure(() => findByProps("showSimpleActionSheet"));

type SearchKeywords<T> = Array<string | ((obj: T & {}) => string)>;

interface AddonPageProps<T extends object, I = any> {
    title: string;
    items: I[];
    searchKeywords: SearchKeywords<T>;
    searchCommands?: (items: readonly T[], query: string) => readonly T[];
    getItemKey?: (item: T) => string;
    defaultSort?: string;
    featuredKey?: string;
    sortOptions?: Record<string, (a: T, b: T) => number>;
    wideFilters?: boolean;
    filterOptions?: Record<string, (item: T) => boolean>;
    defaultFilter?: (item: T) => boolean;
    resolveItem?: (value: I) => T | undefined;
    isEnabled?: (item: T) => boolean;
    showPluginSummary?: boolean;
    showHero?: boolean;
    safeModeHint?: {
        message?: string;
        footer?: ReactNode;
    };
    importFile?: () => void;
    installAction?: {
        label?: string;
        // Ignored when onPress is defined!
        fetchFn?: (url: string) => Promise<void>;
        onPress?: () => void;
    };

    OptionsActionSheetComponent?: ComponentType<any>;

    CardComponent: ComponentType<CardWrapper<T>>;
    ListHeaderComponent?: ComponentType<any>;
    ListFooterComponent?: ComponentType<any>;
    headerHandlesEmpty?: boolean;
    listHeaderProps?: Record<string, unknown>;
}

function InputAlert(props: { label: string, fetchFn: (url: string) => Promise<void>; }) {
    const [value, setValue] = useState("");
    const [error, setError] = useState("");
    const [isFetching, setIsFetching] = useState(false);

    function onConfirmWrapper() {
        setIsFetching(true);

        props.fetchFn(value)
            .then(() => dismissAlert("AddonInputAlert"))
            .catch((e: unknown) => e instanceof Error ? setError(e.message) : String(e))
            .finally(() => setIsFetching(false));
    }

    return <AlertModal
        title={props.label}
        content="Source URL"
        extraContent={
            <Stack style={{ marginTop: -12 }}>
                <TextInput
                    autoFocus={true}
                    isClearable={true}
                    value={value}
                    onChange={(v: string) => {
                        setValue(v);
                        if (error) setError("");
                    }}
                    returnKeyType="done"
                    onSubmitEditing={onConfirmWrapper}
                    state={error ? "error" : undefined}
                    errorMessage={error || undefined}
                />
                <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    style={{ gap: 8 }}
                >
                    <Button
                        size="sm"
                        variant="tertiary"
                        text="Import from clipboard"
                        icon={findAssetId("ClipboardListIcon")}
                        onPress={() => clipboard.getString().then((str: string) => setValue(str))}
                    />
                </ScrollView>
            </Stack>
        }
        actions={
            <Stack>
                {/* Manual button as we don't want alert to immediately dismiss when we tap on it */}
                <Button
                    loading={isFetching}
                    text="Install"
                    variant="primary"
                    disabled={!value || !isValidHttpUrl(value)}
                    onPress={onConfirmWrapper}
                />
                <AlertActionButton
                    disabled={isFetching}
                    text="Cancel"
                    variant="secondary"
                />
            </Stack>
        }
    />;
}

export default function AddonPage<T extends object>({ CardComponent, ...props }: AddonPageProps<T>) {
    const [search, setSearch] = useState("");
    const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(searchTimer.current), []);
    const updateSearch = useCallback((value: string) => {
        clearTimeout(searchTimer.current);
        const next = value.trim();
        // Keep keystrokes in Search while the catalog waits for a pause in typing.
        if (next) searchTimer.current = setTimeout(() => setSearch(next), 100);
        else setSearch("");
    }, []);
    const query = search.trim();
    const [status, setStatus] = useState<"All" | "Enabled" | "Disabled">("All");
    const [sort, setSort] = useState<string>();
    const sortFn = props.sortOptions?.[sort ?? (!query ? props.defaultSort ?? "" : "")];
    const defaultSortLabel = query ? "Relevance" : props.defaultSort ?? "Default order";
    const activeSortLabel = sort ?? defaultSortLabel;
    const [filter, setFilter] = useState("");
    const { bottom: bottomInset } = useSafeAreaInsets();
    const navigation = NavigationNative.useNavigation();
    const commandSearch = query.startsWith("/") && props.searchCommands;
    const matchesFilter = props.filterOptions?.[filter] ?? (commandSearch ? undefined : props.defaultFilter);

    useEffect(() => {
        if (props.OptionsActionSheetComponent) {
            navigation.setOptions({
                headerRight: () => <IconButton
                    size="sm"
                    variant="secondary"
                    icon={findAssetId("MoreHorizontalIcon")}
                    onPress={() => showSheet("AddonMoreSheet", props.OptionsActionSheetComponent!)}
                />
            });
        }
    }, [navigation]);

    const catalog = useMemo(() => {
        const values = props.resolveItem ? props.items.map(props.resolveItem) : props.items;
        return values.filter(item => isNotNil(item) && typeof item === "object");
    }, [props.items, props.resolveItem]);
    const isEnabled = props.isEnabled;
    const { items, enabledCount } = useMemo(() => {
        let enabledCount = 0;
        const items = catalog.filter(item => {
            const enabled = isEnabled?.(item);
            if (enabled) enabledCount++;
            return (!matchesFilter || matchesFilter(item))
                && (status === "All" || !isEnabled || enabled === (status === "Enabled"));
        });
        return { items, enabledCount };
    }, [catalog, isEnabled, matchesFilter, status]);

    const results = useMemo(() => {
        const matches = commandSearch
            ? commandSearch(items, query).map(obj => ({ obj }))
            : query
                ? fuzzysort.go(query, items, { keys: props.searchKeywords })
                : items.map(obj => ({ obj }));
        return sortFn ? matches.sort((a, b) => sortFn(a.obj, b.obj)) : matches;
    }, [items, props.searchKeywords, sortFn, query, commandSearch]);

    // Pin only a matching result, after filters. Preserve explicit sorts and search relevance.
    const featured = props.featuredKey && !query && (!sort || sort === props.defaultSort)
        ? results.find(row => props.getItemKey?.(row.obj) === props.featuredKey) : undefined;
    const rows = featured ? results.filter(row => row !== featured) : results;
    const getItemKey = props.getItemKey;
    const keyExtractor = useCallback(({ obj }: { obj: T }, index: number) =>
        getItemKey?.(obj) ?? String(index), [getItemKey]);
    const renderItem = useCallback(({ item }: { item: Fuzzysort.KeysResult<T> }) =>
        <CardComponent item={item.obj} result={item} />, [CardComponent]);

    const onInstallPress = useCallback(() => {
        if (!props.installAction) return () => { };
        const { label, onPress, fetchFn } = props.installAction;
        if (fetchFn) {
            openAlert("AddonInputAlert", <InputAlert label={label ?? "Install"} fetchFn={fetchFn} />);
        } else {
            onPress?.();
        }
    }, []);

    if (results.length === 0 && !query && status === "All" && !filter && !props.showHero && !props.ListHeaderComponent && !props.items.length) {
        return <View style={{ gap: 32, flexGrow: 1, justifyContent: "center", alignItems: "center" }}>
            <View style={{ gap: 8, alignItems: "center" }}>
                <Image source={findAssetId("empty_quick_switcher")!} />
                <Text variant="text-lg/semibold" color="text-default">
                    No {props.title.toLowerCase()} installed
                </Text>
            </View>
            <Button
                size="lg"
                icon={findAssetId("DownloadIcon")}
                text={props.installAction?.label ?? "Install"}
                onPress={onInstallPress}
            />
        </View>;
    }

    const headerElement = (
        <View style={{ paddingTop: 24, paddingBottom: 10, gap: 10 }}>
            {props.showHero && <View style={{ marginBottom: 14 }}><AddonsHero title={props.title} /></View>}
            <View style={{ flexDirection: "row", gap: 8 }}>
                <Search style={{ flex: 1, minWidth: 0 }} isRound={!!props.sortOptions} onChangeText={updateSearch} />
                {props.sortOptions && <IconButton
                    icon={findAssetId("ArrowsUpDownIcon")}
                    variant="tertiary"
                    accessibilityLabel={`Sort add-ons, current order: ${activeSortLabel}`}
                    onPress={() => showSimpleActionSheet({
                        key: "AddonListSortOptions",
                        header: {
                            title: `Sort add-ons · ${activeSortLabel}`,
                            onClose: () => hideActionSheet("AddonListSortOptions"),
                        },
                        options: [
                            { label: defaultSortLabel, onPress: () => setSort(undefined) },
                            ...Object.keys(props.sortOptions!).filter(name => name !== defaultSortLabel).map(name => ({
                                label: name,
                                onPress: () => setSort(name),
                            })),
                        ],
                    })}
                />}
            </View>
            {props.showPluginSummary && props.isEnabled && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {([
                    ["Available", catalog.length, "All"],
                    ["Enabled", enabledCount, "Enabled"],
                ] as const).map(([label, count, next]) => <Pressable key={label}
                    accessibilityRole="button" accessibilityLabel={count + " " + label.toLowerCase()}
                    onPress={() => { setStatus(next); setFilter(""); }}
                    style={{ flex: 1, minWidth: 90, padding: 16, gap: 4, alignItems: "center", borderRadius: 22, backgroundColor: next === "Enabled" ? "#183D36" : "#12253A" }}>
                    <PixelLabel text={String(count)} scale={0.8} />
                    <PixelLabel text={label} />
                </Pressable>)}
            </View>}
            {props.isEnabled && <CatalogFilters options={["All", "Enabled", "Disabled"]} selected={status} onChange={setStatus} />}
            {props.wideFilters && props.filterOptions && <CatalogFilters options={["All", ...Object.keys(props.filterOptions)]}
                selected={filter || "All"} onChange={name => setFilter(name === "All" ? "" : name)} />}
            {!props.wideFilters && props.filterOptions && <ScrollView horizontal showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>
                {["", ...Object.keys(props.filterOptions)].map(name => (
                    <Pressable key={name || "default"} accessibilityRole="button" accessibilityState={{selected:filter===name}}
                        style={{paddingHorizontal:12,paddingVertical:9,borderRadius:10,backgroundColor:filter===name?"#abd9ff":"#203957"}} onPress={()=>setFilter(name)}>
                        <Text variant="text-sm/medium" style={{color:filter===name?"#102743":"#e2f2ff"}}>{name || "Default"}</Text>
                    </Pressable>
                ))}
            </ScrollView>}
            <Text variant="text-sm/medium" color="text-muted">
                {results.length} shown{props.isEnabled ? ` · ${enabledCount} enabled` : ""}
            </Text>
        </View>
    );

    return (
        <ErrorBoundary>
            <View style={{ flex: 1 }}><CloudSky />
            <View style={{ flex: 1, alignSelf: "center", width: "100%", maxWidth: 840 }}>
            <FlashList
                data={rows}
                extraData={search}
                keyExtractor={getItemKey ? keyExtractor : undefined}
                keyboardShouldPersistTaps="handled"
                estimatedItemSize={136}
                ListHeaderComponent={<>{headerElement}{props.ListHeaderComponent && <props.ListHeaderComponent {...props.listHeaderProps} featured={featured ? <CardComponent item={featured.obj} result={featured as Fuzzysort.KeysResult<T>} /> : null} query={query} status={status} filter={filter} hasResults={results.length > 0} />}</>}
                ListEmptyComponent={props.headerHandlesEmpty ? null : () => <View style={{ gap: 12, padding: 12, alignItems: "center" }}>
                    <Image source={findAssetId("devices_not_found")!} />
                    <Text variant="text-lg/semibold" color="text-default">
                        {filter ? "No plugins match these filters." : "No add-ons match this view."}
                    </Text>
                    {(filter || status !== "All") && <Button variant="secondary" size="sm" text="Clear filters" onPress={() => {
                        setFilter("");
                        setStatus("All");
                    }} />}
                </View>}
                contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: bottomInset + (props.installAction ? 84 : 16) }}
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
                ListFooterComponent={settings.safeMode?.enabled && props.safeModeHint?.message ? <>
                    <Text variant="text-sm/medium" color="text-muted" style={{ marginTop: 16 }}>{props.safeModeHint.message}</Text>
                    {props.safeModeHint.footer}
                    {props.ListFooterComponent && <props.ListFooterComponent />}
                </> : props.ListFooterComponent}
                renderItem={renderItem}
            />
            {props.installAction && <View style={{ position: "absolute", right: 16, bottom: bottomInset + 12 }}>
                <IconButton icon={findAssetId("PlusLargeIcon")} size="lg" variant="primary"
                    accessibilityLabel={props.installAction.label ?? "Install"}
                    onPress={() => {
                        if (!props.importFile) return onInstallPress();
                        showSimpleActionSheet({
                            key: "AddonInstallOptions",
                            header: { title: props.installAction?.label ?? "Install", onClose: () => hideActionSheet("AddonInstallOptions") },
                            options: [
                                { label: "Install from URL", onPress: onInstallPress },
                                { label: "Import .cx file", onPress: props.importFile },
                            ],
                        });
                    }} />
            </View>}
            </View>
            </View>
        </ErrorBoundary>
    );
}
