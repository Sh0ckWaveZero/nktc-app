export interface BehaviorRecordEntry {
  createdAt?: string | Date;
}

export interface IndividualRecordStudent {
  id: string;
  classroomId?: string | null;
  classroom?: { id?: string; name?: string } | null;
  student?: { classroomId?: string | null } | null;
  user?: {
    username?: string;
    account?: { title?: string | null; firstName?: string | null; lastName?: string | null; avatar?: string | null };
  } | null;
  badnessIndividual?: BehaviorRecordEntry[] | null;
  goodnessIndividual?: BehaviorRecordEntry[] | null;
}
