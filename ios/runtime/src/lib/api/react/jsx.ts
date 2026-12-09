import { after } from "@lib/api/patcher";
import { findByPropsLazy } from "@metro";

type Callback = (Component: any, ret: JSX.Element) => JSX.Element;
type ComponentTarget = string | object;
type Hooks = { normal: Callback[]; final: Callback[]; };
const hooks = new Map<ComponentTarget, Hooks>();
export const settingsListShape = {};
const warnedCallbacks = new WeakSet<Callback>();
const memoType = Symbol.for("react.memo");
const forwardRefType = Symbol.for("react.forward_ref");

function namedHooks(name: unknown): Hooks | undefined {
    return typeof name === "string" ? hooks.get(name) : undefined;
}

const jsxRuntime = findByPropsLazy("jsx", "jsxs");

export function onJsxCreate(Component: ComponentTarget, callback: Callback, afterOthers = false) {
    let entry = hooks.get(Component);
    if (!entry) {
        entry = { normal: [], final: [] };
        hooks.set(Component, entry);
    }
    (afterOthers ? entry.final : entry.normal).push(callback);
}

export function deleteJsxCreate(Component: ComponentTarget, callback: Callback, afterOthers = false) {
    const entry = hooks.get(Component);
    if (!entry) return;
    const cbs = afterOthers ? entry.final : entry.normal;
    const index = cbs.indexOf(callback);
    if (index < 0) return;
    cbs.splice(index, 1);
    if (!entry.normal.length && !entry.final.length) hooks.delete(Component);
}

/**
 * @internal
 */
export function patchJsx() {
    const callback = ([Component]: unknown[], ret: JSX.Element) => {
        if (!ret || typeof ret !== "object") return;
        // Band-aid fix for iOS invalid element type crashes
        if (typeof ret.type === 'undefined') {
            return { ...ret, type: "RCTView" };
        }

        if (!hooks.size || !Component || typeof Component === "string") return;

        const component: any = Component;
        const inner = component.$$typeof === memoType ? component.type : component;
        const target = typeof inner === "function" ? inner
            : inner?.$$typeof === forwardRefType && typeof inner.render === "function" ? inner.render : null;
        if (!target) return;

        // Most elements have no CloudCord hook. Avoid allocating a candidate
        // array for each chat row, composer update and native control.
        const named = namedHooks(component.displayName)
            ?? (inner !== component ? namedHooks(inner?.displayName) : undefined)
            ?? (target !== inner ? namedHooks(target.displayName) : undefined)
            ?? namedHooks(target.name);
        const direct = hooks.get(component);
        const shape = Array.isArray((ret.props as any)?.node?.sections) ? hooks.get(settingsListShape) : undefined;
        if (named || direct || shape) {
            for (const cb of [...(named?.normal ?? []), ...(direct?.normal ?? []),
                ...(shape?.normal ?? []), ...(named?.final ?? []), ...(direct?.final ?? []), ...(shape?.final ?? [])]) {
                try {
                    // Discord/React may freeze these objects. Never write into
                    // its native element or leak a half-applied hook on failure.
                    const editable = { ...ret, props: { ...ret.props } };
                    const changed = cb(target, editable);
                    const next = changed === undefined ? editable : changed;
                    if (!next || typeof next !== "object" || next.type == null) throw new Error("Profile hook returned an invalid React element");
                    ret = next;
                } catch (error) {
                    if (!warnedCallbacks.has(cb)) {
                        warnedCallbacks.add(cb);
                        console.warn(`[CloudCord] Skipped failed JSX hook for ${target.name || component.displayName || "component"}`, error);
                    }
                }
            }
            return ret;
        }
    };

    const patches = [
        after("jsx", jsxRuntime, callback),
        after("jsxs", jsxRuntime, callback)
    ];

    return () => patches.forEach(unpatch => unpatch());
}
