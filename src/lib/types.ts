export type Topic = { title:string; subtopics:string[]; objectives:string[]; estimated_minutes:number; difficulty:"easy"|"medium"|"hard"; source_excerpt?:string };
export type SubjectSyllabus = { subject:string; topics:Topic[]; syllabus_notes?:string };
export type StudySession = { date:string; start_time:string; duration_minutes:number; subject:string; topic:string; activity:string; session_type:"learn"|"practice"|"revision"|"test" };
