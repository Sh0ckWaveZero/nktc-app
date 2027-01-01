SELECT "academicYearId", count(*) AS reports,
       sum(cardinality(present)) AS present, sum(cardinality(absent)) AS absent,
       sum(cardinality(late)) AS late, sum(cardinality(leave)) AS leave,
       sum(cardinality(internship)) AS internship
FROM "reportCheckIn"
GROUP BY 1 ORDER BY 1;

SELECT "academicYearId", "classroomId", ("checkInDate" + interval '7 hours')::date AS school_day,
       count(*) AS reports, array_agg(id ORDER BY updated_at DESC) AS report_ids
FROM "reportCheckIn"
GROUP BY 1,2,3 HAVING count(*) > 1
ORDER BY 1,2,3;
