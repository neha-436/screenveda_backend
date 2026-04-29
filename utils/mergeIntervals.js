function mergeIntervals(sessions) {

    let intervals = sessions.map(s => ({
        start: s.start_time,
        end: s.end_time
    }));

    // Sort by start time
    intervals.sort((a, b) => a.start - b.start);

    let merged = [];

    for (let interval of intervals) {

        if (merged.length === 0) {
            merged.push(interval);
        } else {
            let last = merged[merged.length - 1];

            if (interval.start <= last.end) {
                // Overlap → merge
                last.end = Math.max(last.end, interval.end);
            } else {
                merged.push(interval);
            }
        }
    }

    return merged;
}

module.exports = mergeIntervals;
