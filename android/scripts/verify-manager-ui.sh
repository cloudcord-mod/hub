set -eu
sleep 8
for attempt in {1..8}; do
    adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' || true
    adb shell uiautomator dump /sdcard/manager.xml || true
    adb exec-out cat /sdcard/manager.xml > /tmp/manager-screen.xml
    head -c 450 /tmp/manager-screen.xml
    if grep -Eq 'package="com[.](google[.])?android[.]permissioncontroller"' /tmp/manager-screen.xml && grep -qi 'notifications' /tmp/manager-screen.xml; then
        adb shell input keyevent KEYCODE_BACK
        sleep 2
        continue
    fi
    if grep -Fq 'package="com.getcloudcord.manager"' /tmp/manager-screen.xml; then
        adb shell pidof com.getcloudcord.manager
        exit 0
    fi
    sleep 3
done
adb logcat -b crash -d | tail -60
exit 1
