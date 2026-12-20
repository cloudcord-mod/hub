const unique = (v: string, i: number, values: readonly string[]) => values.indexOf(v) === i;
function hex(values: number[]) {
    return "#" + values.map(n => Math.round(n).toString(16).padStart(2, "0")).join("");
}
function render(input: string, compute: (value: string) => string | false | undefined) {
    if (!input.trim() || input.length > 4000) return;
    try {
        const value = compute(input.trim());
        if (value && value.length <= 2000) return value;
    } catch { return; }
}
export const studioCommands = {
    studioStreamDataUsage(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*b*.45;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " GB";
    },
    studioUploadHeadroom(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = 100*(1-b/a);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " % free";
    },
    studioRecordingCapacity(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*8000/b/60;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " minutes";
    },
    studioAudioFileSize(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*b*.0075;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " MB";
    },
    studioVideoBitsPerPixel(raw0: string, raw1: string, raw2: string, raw3: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        const d = Number(raw3);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0
            || !raw3.trim() || !Number.isFinite(d) || d <= 0) return;
        const value = a*1e6/b/c/d;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " bits per pixel per frame";
    },
    studioTimeLapseInterval(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0) return;
        const value = a*60/b/c;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " seconds between shots";
    },
    studioSlowMotionLength(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0) return;
        const value = a*b/c;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " seconds";
    },
    studioClipSpeed(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = 100*a/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " % speed";
    },
    studioFrameShutter(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || b > 360) return;
        const value = 1000*b/360/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " ms exposure";
    },
    studioGIFLoopCount(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0) return;
        const value = Math.floor(a*c/b);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " full loops";
    },
    studioSpriteSheetRows(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = Math.ceil(a/b);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " rows";
    },
    studioSubtitlePace(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = b/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " characters per second";
    },
    studioCrossfadeRuntime(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c < 0) return;
        const value = a-(b-1)*c;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " seconds";
    },
    studioBeatDelay(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = 60000*b/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " ms";
    },
    studioSampleLatency(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = 1000*a/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " ms";
    },
    studioGainToDecibels(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = 20*Math.log10(a);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " dB";
    },
    studioDecibelsToGain(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a)) return;
        const value = 10**(a/20);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " amplitude";
    },
    studioPitchInCents(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = 1200*Math.log2(a/b);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " cents";
    },
    studioStereoPCMRate(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*b*2/1000;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " kbps";
    },
    studioRenderTimeRemaining(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0) return;
        const value = Math.ceil(a/c)*b/60;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " minutes";
    },
    studioCameraFieldOfView(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = 360*Math.atan(a/(2*b))/Math.PI;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " degrees";
    },
    studioPrintResolution(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " PPI";
    },
    studioBannerCropLoss(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = 100*(1-Math.min(a/b/2.5,2.5*b/a));
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " % cropped for 5 to 2";
    },
    studioAvatarSafeSquare(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = Math.floor(a/Math.SQRT2);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " px inside circle";
    },
    studioGridTileWidth(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c < 0) return;
        const value = Math.floor((a-(b-1)*c)/b);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " px";
    },
    studioLayoutGutter(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0) return;
        const value = (a-b*c)/(b-1);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " px between tiles";
    },
    studioBorderRadiusRatio(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a < 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = 100*a/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " %";
    },
    studioPixelArtScale(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = Math.floor(a/b);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " integer scale";
    },
    studioDPIScale(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*160/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " dp";
    },
    studioTextureMipmapSize(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*b*4*4/3/1048576;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " MiB approximately";
    },
    studioAnimationFrameBudget(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = 1000/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " ms per frame";
    },
    studioDroppedFrameRate(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0
            || b > a) return;
        const value = 100*b/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " % dropped";
    },
    studioBenchmarkSpeedup(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " times faster";
    },
    studioInputDelayFrames(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a < 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*b/1000;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " frames";
    },
    studioCacheSavings(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0) return;
        const value = 100*(1-b/a);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " % saved";
    },
    studioBatteryDrainRate(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || a > 100) return;
        const value = a*60/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " % per hour";
    },
    studioServerGrowthRate(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0) return;
        const value = 100*(b-a)/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " %";
    },
    studioNetMemberChange(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a < 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0) return;
        const value = a-b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " members";
    },
    studioMemberRetention(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0
            || b > a) return;
        const value = 100*b/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " % retained";
    },
    studioMessageDensity(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " messages per active member";
    },
    studioGoalETA(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a < 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = Math.ceil(a/b);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " days";
    },
    studioModeratorCoverage(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0) return;
        const value = Math.ceil(a/b)*c;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " shifts";
    },
    studioTicketBacklogETA(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c < 0
            || b <= c) return;
        const value = a/(b-c);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " days";
    },
    studioTicketLoad(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0) return;
        const value = a*c/b/60;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " hours per agent";
    },
    studioResponseSLA(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0
            || b > a) return;
        const value = 100*(a-b)/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " % on time";
    },
    studioEventCapacity(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0
            || b > a) return;
        const value = Math.floor((a-b)/c);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " more groups";
    },
    studioTournamentByes(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = 2**Math.ceil(Math.log2(a))-a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " first round byes";
    },
    studioRoundRobinMatches(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = a*(a-1)/2;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " games";
    },
    studioSwissRounds(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = Math.ceil(Math.log2(a));
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " suggested rounds";
    },
    studioBracketDuration(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c <= 0) return;
        const value = Math.ceil(a/b)*c;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " minutes without breaks";
    },
    studioVoteQuorum(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || b > 100) return;
        const value = Math.ceil(a*b/100);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " votes required";
    },
    studioPollLead(raw0: string, raw1: string, raw2: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0
            || !raw2.trim() || !Number.isFinite(c) || c < 0) return;
        const value = a-b-c;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " votes ahead if remaining votes go to second";
    },
    studioShowcasePayout(raw0: string, raw1: string, raw2: string, raw3: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        const d = Number(raw3);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0
            || !raw2.trim() || !Number.isFinite(c) || c < 0
            || !raw3.trim() || !Number.isFinite(d) || d < 0) return;
        const value = c+b*.05+a*d/1000;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " USD";
    },
    studioCreatorCPM(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*1000/b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " per thousand views";
    },
    studioEngagementRate(raw0: string, raw1: string, raw2: string, raw3: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        const c = Number(raw2);
        const d = Number(raw3);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b < 0
            || !raw2.trim() || !Number.isFinite(c) || c < 0
            || !raw3.trim() || !Number.isFinite(d) || d < 0) return;
        const value = 100*(b+c+d)/a;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " %";
    },
    studioReplayBufferSize(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*b/8;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " MB";
    },
    studioVerticalCropWidth(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = Math.floor(a*9/16);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " px for 9 by 16";
    },
    studioAudioNyquistLimit(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = a/2;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " Hz";
    },
    studioPanningDistance(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a*b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " pixels";
    },
    studioThumbnailBleed(raw0: string, raw1: string) {
        const a = Number(raw0);
        const b = Number(raw1);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0
            || !raw1.trim() || !Number.isFinite(b) || b <= 0) return;
        const value = a+2*b;
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " px including both margins";
    },
    studioChannelSlowmodeCapacity(raw0: string) {
        const a = Number(raw0);
        if (!raw0.trim() || !Number.isFinite(a) || a <= 0) return;
        const value = Math.floor(3600/a);
        if (Number.isFinite(value)) return Number(value.toPrecision(8)) + " messages per hour";
    },
    studioBioMeter(raw0: string) {
        return render(raw0, s => {
            return [...s].length+" / 190 · "+(190-[...s].length)+" left";
        });
    },
    studioBioParagraphs(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.join("\n\n");
        });
    },
    studioProfileInitials(raw0: string) {
        return render(raw0, s => {
            const words = s.split(/\s+/);
            return words.slice(0,3).map(w=>[...w][0]).join("").toUpperCase();
        });
    },
    studioUsernameIdeas(raw0: string) {
        return render(raw0, s => {
            const slug = s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
            return [slug,slug.replace(/-/g,"_"),slug.replace(/-/g,".")].filter(unique).join("\n");
        });
    },
    studioPronounLine(raw0: string) {
        return render(raw0, s => {
            const words = s.split(/\s+/);
            return words.join(" / ");
        });
    },
    studioProfileInterests(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.join("  •  ");
        });
    },
    studioSocialHandleList(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>"@"+l.replace(/^@/,"")).join(" · ");
        });
    },
    studioProfileAccent(raw0: string) {
        return render(raw0, s => {
            const rgb = /^#?[0-9a-f]{6}$/i.test(s) ? s.replace("#","").match(/../g)!.map(v=>parseInt(v,16)) : undefined;
            return rgb&&hex(rgb.map(x=>x*.7));
        });
    },
    studioComplementColor(raw0: string) {
        return render(raw0, s => {
            const rgb = /^#?[0-9a-f]{6}$/i.test(s) ? s.replace("#","").match(/../g)!.map(v=>parseInt(v,16)) : undefined;
            return rgb&&hex(rgb.map(x=>255-x));
        });
    },
    studioGrayscalePreview(raw0: string) {
        return render(raw0, s => {
            const rgb = /^#?[0-9a-f]{6}$/i.test(s) ? s.replace("#","").match(/../g)!.map(v=>parseInt(v,16)) : undefined;
            return rgb&&hex(Array(3).fill(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114));
        });
    },
    studioColorTints(raw0: string) {
        return render(raw0, s => {
            const rgb = /^#?[0-9a-f]{6}$/i.test(s) ? s.replace("#","").match(/../g)!.map(v=>parseInt(v,16)) : undefined;
            return rgb&&[.2,.4,.6,.8].map(t=>hex(rgb.map(x=>x+(255-x)*t))).join(" ");
        });
    },
    studioColorChannels(raw0: string) {
        return render(raw0, s => {
            const rgb = /^#?[0-9a-f]{6}$/i.test(s) ? s.replace("#","").match(/../g)!.map(v=>parseInt(v,16)) : undefined;
            return rgb&&"rgb("+rgb.join(", ")+")";
        });
    },
    studioProfileSwatches(raw0: string) {
        return render(raw0, s => {
            return (s.match(/#[0-9a-f]{6}\b/gi)||[]).map(x=>x.toUpperCase()).filter(unique).join("\n");
        });
    },
    studioThemeVariables(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.filter(l=>/^#[a-f0-9]{6}$/i.test(l)).map((l,i)=>"--accent-"+(i+1)+": "+l+";").join("\n");
        });
    },
    studioGradientCSS(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.length>1&&lines.every(l=>/^#[a-f0-9]{6}$/i.test(l))&&"linear-gradient(135deg, "+lines.join(", ")+")";
        });
    },
    studioCSSMinifier(raw0: string) {
        return render(raw0, s => {
            return s.replace(/\s*([{}:;,])\s*/g,"$1").replace(/;}/g,"}");
        });
    },
    studioChannelSlug(raw0: string) {
        return render(raw0, s => {
            const slug = s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
            return slug;
        });
    },
    studioChannelTree(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map((l,i)=>(i===lines.length-1?"└ ":"├ ")+"# "+l).join("\n");
        });
    },
    studioRoleLadder(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map((l,i)=>"**"+(lines.length-i)+"** · "+l).join("\n");
        });
    },
    studioRuleNumbering(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map((l,i)=>"**Rule "+(i+1)+".** "+l).join("\n");
        });
    },
    studioForumTitleCheck(raw0: string) {
        return render(raw0, s => {
            const words = s.split(/\s+/);
            return [...s].length+" / 100 · "+(words.length<3?"Add context":"Descriptive length");
        });
    },
    studioAnnouncementHeadline(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return "## "+lines[0]+"\n"+lines.slice(1).join("\n");
        });
    },
    studioFAQBuilder(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>l.split(" | ")).filter(v=>v.length===2).map(v=>"**"+v[0]+"**\n"+v[1]).join("\n\n");
        });
    },
    studioReleaseHighlights(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>"• "+l.replace(/^[-*] /,"")).join("\n")+"\n\n"+lines.length+" changes";
        });
    },
    studioPatchGrouping(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return ["fix","add","change","remove"].map(k=>[k,lines.filter(l=>l.toLowerCase().startsWith(k+":"))]).filter(v=>v[1].length).map(v=>"**"+v[0]+"**\n"+(v[1] as string[]).map(l=>"- "+l.slice(l.indexOf(":")+1).trim()).join("\n")).join("\n\n");
        });
    },
    studioBugSteps(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map((l,i)=>"Step "+(i+1)+" → "+l).join("\n")+"\nExpected: \nActual: ";
        });
    },
    studioTicketSummary(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            const words = s.split(/\s+/);
            return lines.length+" lines · "+words.length+" words\nFirst: "+lines[0]+"\nLast: "+lines[lines.length-1];
        });
    },
    studioConversationSpeakers(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.filter(l=>l.includes(":")).map(l=>l.split(":")[0]).filter(unique).join(", ");
        });
    },
    studioMentionCounter(raw0: string) {
        return render(raw0, s => {
            return (s.match(/<@!?\d+>/g)||[]).length+" mentions";
        });
    },
    studioQuietMentions(raw0: string) {
        return render(raw0, s => {
            return s.replace(/@/g,"@\u200b");
        });
    },
    studioEmojiInventory(raw0: string) {
        return render(raw0, s => {
            return (s.match(/<a?:\w+:\d+>/g)||[]).filter(unique).join("\n");
        });
    },
    studioEmojiNames(raw0: string) {
        return render(raw0, s => {
            return Array.from(s.matchAll(/<a?:(\w+):\d+>/g),m=>":"+m[1]+":").join(" ");
        });
    },
    studioExtractChannels(raw0: string) {
        return render(raw0, s => {
            return (s.match(/<#\d+>/g)||[]).filter(unique).join(" ");
        });
    },
    studioLinkInventory(raw0: string) {
        return render(raw0, s => {
            return (s.match(/https?:\/\/[^\s<>]+/g)||[]).filter(unique).join("\n");
        });
    },
    studioLinkDomains(raw0: string) {
        return render(raw0, s => {
            return Array.from(s.matchAll(/https?:\/\/([^/\s?#]+)/gi),m=>m[1].toLowerCase()).filter(unique).join("\n");
        });
    },
    studioSuppressEmbeds(raw0: string) {
        return render(raw0, s => {
            return s.replace(/https?:\/\/[^\s<>]+/g,"<$&>");
        });
    },
    studioMarkdownLinks(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>l.split(" | ")).filter(v=>/^https?:\/\//.test(v[1])).map(v=>"["+v[0]+"]("+v[1]+")").join("\n");
        });
    },
    studioStripMarkdownLinks(raw0: string) {
        return render(raw0, s => {
            return s.replace(/\[([^\]]+)\]\([^)]+\)/g,"$1");
        });
    },
    studioDiscordQuoteCleanup(raw0: string) {
        return render(raw0, s => {
            return s.replace(/^>+\s?/gm,"");
        });
    },
    studioRemoveTimestamps(raw0: string) {
        return render(raw0, s => {
            return s.replace(/<t:\d+(?::[a-zA-Z])?>/g,"").trim();
        });
    },
    studioHashtagExtractor(raw0: string) {
        return render(raw0, s => {
            return (s.match(/#[A-Za-z0-9_]+/g)||[]).filter(unique).join(" ");
        });
    },
    studioHashtagBuilder(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>"#"+l.replace(/\s/g,"")).join(" ");
        });
    },
    studioCaptionHook(raw0: string) {
        return render(raw0, s => {
            return s.split(/[.!?\n]/)[0].slice(0,100);
        });
    },
    studioCaptionBeats(raw0: string) {
        return render(raw0, s => {
            return s.split(/[.!?]+\s+/).map((l,i)=>"["+(i+1)+"] "+l).join("\n");
        });
    },
    studioSentenceSplitter(raw0: string) {
        return render(raw0, s => {
            return s.replace(/([.!?])\s+/g,"$1\n");
        });
    },
    studioParagraphCount(raw0: string) {
        return render(raw0, s => {
            return s.split(/\n\s*\n/).length+" paragraphs";
        });
    },
    studioLongestSentence(raw0: string) {
        return render(raw0, s => {
            return s.split(/[.!?]+/).sort((a,b)=>b.length-a.length)[0].trim();
        });
    },
    studioRepeatedWords(raw0: string) {
        return render(raw0, s => {
            const words = s.split(/\s+/);
            return words.filter((w,i)=>i>0&&w.toLowerCase()===words[i-1].toLowerCase()).filter(unique).join(", ");
        });
    },
    studioRemoveFillerWords(raw0: string) {
        return render(raw0, s => {
            return s.replace(/\b(um+|uh+|erm+)\b[, ]*/gi,"");
        });
    },
    studioReadingLevelStats(raw0: string) {
        return render(raw0, s => {
            const words = s.split(/\s+/);
            return words.length+" words · "+(words.length/Math.max(1,s.split(/[.!?]+/).filter(x=>x.trim()).length)).toFixed(1)+" words per sentence";
        });
    },
    studioAcrostic(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>[...l][0]).join("");
        });
    },
    studioWordLadderLayout(raw0: string) {
        return render(raw0, s => {
            const words = s.split(/\s+/);
            return words.slice(0,15).map((w,i)=>words.slice(0,i+1).join(" ")).join("\n");
        });
    },
    studioSentenceCase(raw0: string) {
        return render(raw0, s => {
            return s.toLowerCase().replace(/(^|[.!?]\s+)[a-z]/g,x=>x.toUpperCase());
        });
    },
    studioSmartQuotes(raw0: string) {
        return render(raw0, s => {
            return s.replace(/"([^"]+)"/g,"“$1”").replace(/(\w)'(\w)/g,"$1’$2");
        });
    },
    studioPlainPunctuation(raw0: string) {
        return render(raw0, s => {
            return s.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[–—]/g,"-").replace(/…/g,"...");
        });
    },
    studioFixSpacing(raw0: string) {
        return render(raw0, s => {
            return s.replace(/[ \t]+([,;.!?])/g,"$1").replace(/([,;!?])([a-z])/gi,"$1 $2");
        });
    },
    studioCollapseBlankLines(raw0: string) {
        return render(raw0, s => {
            return s.replace(/\n{3,}/g,"\n\n");
        });
    },
    studioNormalizeIndent(raw0: string) {
        return render(raw0, s => {
            return s.split("\n").map(l=>l.replace(/^\t+/g,m=>"  ".repeat(m.length))).join("\n");
        });
    },
    studioStripLineNumbers(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>l.replace(/^\d+[.):]\s*/,"")).join("\n");
        });
    },
    studioDuplicateLinesReport(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.filter((l,i)=>lines.indexOf(l)!==i).filter(unique).join("\n");
        });
    },
    studioLineLengthAudit(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map((l,i)=>(i+1)+": "+[...l].length).join("\n");
        });
    },
    studioLongestLine(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.sort((a,b)=>b.length-a.length)[0];
        });
    },
    studioNaturalSort(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.sort((a,b)=>a.localeCompare(b,"en",{numeric:true})).join("\n");
        });
    },
    studioSortByLength(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.sort((a,b)=>a.length-b.length).join("\n");
        });
    },
    studioGroupByInitial(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>l[0].toUpperCase()).filter(unique).sort().map(k=>k+": "+lines.filter(l=>l[0].toUpperCase()===k).join(", ")).join("\n");
        });
    },
    studioJoinAsOxfordList(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.length<3?lines.join(" and "):lines.slice(0,-1).join(", ")+", and "+lines[lines.length-1];
        });
    },
    studioListToJSON(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return JSON.stringify(lines);
        });
    },
    studioJSONStringLiteral(raw0: string) {
        return render(raw0, s => {
            return JSON.stringify(s);
        });
    },
    studioKeyValueToJSON(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return JSON.stringify(Object.fromEntries(lines.filter(l=>l.includes("=")).map(l=>[l.slice(0,l.indexOf("=")),l.slice(l.indexOf("=")+1)])));
        });
    },
    studioFileExtensionReport(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>l.split(".").pop()||"").filter(unique).join(", ");
        });
    },
    studioFileBasenames(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>l.split(/[\\/]/).pop()).join("\n");
        });
    },
    studioFileStemList(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>l.replace(/\.[^./\\]+$/,"")).join("\n");
        });
    },
    studioSafeFileTitle(raw0: string) {
        return render(raw0, s => {
            return s.replace(/[<>:"/\\|?*]/g,"_").replace(/[. ]+$/,"").slice(0,160);
        });
    },
    studioPascalIdentifier(raw0: string) {
        return render(raw0, s => {
            const words = s.split(/\s+/);
            return words.map(w=>w[0].toUpperCase()+w.slice(1).toLowerCase()).join("");
        });
    },
    studioSplitIdentifier(raw0: string) {
        return render(raw0, s => {
            return s.replace(/([a-z])([A-Z])/g,"$1 $2").replace(/[_-]/g," ");
        });
    },
    studioMonthEnd(raw0: string) {
        return render(raw0, s => {
            return new Date(Date.UTC(new Date(s).getUTCFullYear(),new Date(s).getUTCMonth()+1,0)).toISOString().slice(0,10);
        });
    },
    studioDayOfYear(raw0: string) {
        return render(raw0, s => {
            return String(Math.floor((Date.parse(s)-Date.UTC(new Date(s).getUTCFullYear(),0,1))/86400000)+1);
        });
    },
    studioISODateSort(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>new Date(l).toISOString().slice(0,10)).sort().join("\n");
        });
    },
    studioDateRangeSpan(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return String((Math.max(...lines.map(Date.parse))-Math.min(...lines.map(Date.parse)))/86400000)+" days";
        });
    },
    studioMedianValue(raw0: string) {
        return render(raw0, s => {
            const nums = s.split(/[,\s]+/).map(Number).sort((a,b) => a-b);
            if (!nums.every(Number.isFinite)) return;
            return String((nums[Math.floor((nums.length-1)/2)]+nums[Math.floor(nums.length/2)])/2);
        });
    },
    studioSampleRange(raw0: string) {
        return render(raw0, s => {
            const nums = s.split(/[,\s]+/).map(Number).sort((a,b) => a-b);
            if (!nums.every(Number.isFinite)) return;
            return String(nums[nums.length-1]-nums[0]);
        });
    },
    studioSampleSpread(raw0: string) {
        return render(raw0, s => {
            const nums = s.split(/[,\s]+/).map(Number).sort((a,b) => a-b);
            if (!nums.every(Number.isFinite)) return;
            const mean = nums.reduce((a,b)=>a+b,0)/nums.length;
            return String(Math.sqrt(nums.reduce((a,n)=>a+(n-mean)**2,0)/nums.length));
        });
    },
    studioNinetiethPercentile(raw0: string) {
        return render(raw0, s => {
            const nums = s.split(/[,\s]+/).map(Number).sort((a,b) => a-b);
            if (!nums.every(Number.isFinite)) return;
            return String(nums[Math.ceil(nums.length*.9)-1]);
        });
    },
    studioOutlierCheck(raw0: string) {
        return render(raw0, s => {
            const nums = s.split(/[,\s]+/).map(Number).sort((a,b) => a-b);
            if (!nums.every(Number.isFinite)) return;
            const mean = nums.reduce((a,b)=>a+b,0)/nums.length;
            return nums.filter(n=>Math.abs(n-mean)>2*Math.sqrt(nums.reduce((a,x)=>a+(x-mean)**2,0)/nums.length)).join(", ")||"No values beyond two standard deviations";
        });
    },
    studioRunningTotals(raw0: string) {
        return render(raw0, s => {
            const nums = s.split(/[,\s]+/).map(Number).sort((a,b) => a-b);
            if (!nums.every(Number.isFinite)) return;
            return s.split(/[,\s]+/).map(Number).map((_,i,v)=>v.slice(0,i+1).reduce((a,b)=>a+b,0)).join(", ");
        });
    },
    studioBestOfSeries(raw0: string) {
        return render(raw0, s => {
            const nums = s.split(/[,\s]+/).map(Number).sort((a,b) => a-b);
            if (!nums.every(Number.isFinite)) return;
            const mean = nums.reduce((a,b)=>a+b,0)/nums.length;
            return nums[nums.length-1]+" best · "+mean.toFixed(2)+" average";
        });
    },
    studioTeamPairings(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.filter((_,i)=>i%2===0).map((l,i)=>l+" vs "+(lines[i*2+1]||"Bye")).join("\n");
        });
    },
    studioShiftHandoffs(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map((l,i)=>l+" → "+lines[(i+1)%lines.length]).join("\n");
        });
    },
    studioSeatAssignments(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map((l,i)=>String.fromCharCode(65+Math.floor(i/8))+(i%8+1)+" · "+l).join("\n");
        });
    },
    studioRankedPodium(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.slice(0,3).map((l,i)=>["Gold","Silver","Bronze"][i]+" · "+l).join("\n");
        });
    },
    studioTaskOwners(raw0: string) {
        return render(raw0, s => {
            const lines = s.split(/\r?\n/).map(v => v.trim()).filter(Boolean);
            return lines.map(l=>l.split(":")).filter(v=>v.length>1).map(v=>"**"+v.shift()+"** → "+v.join(":").trim()).join("\n");
        });
    },
};
