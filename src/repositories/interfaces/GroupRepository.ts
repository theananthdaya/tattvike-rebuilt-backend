import { Groups, GroupsWithRelations } from '@/lib/types/dataModels';

export interface GroupRepository {
  getAllGroups(): Promise<Groups[]>;
  getGroupById(id: string): Promise<Groups | null>;
  getGroupByTitle(title: string): Promise<Groups | null>;
  createGroup(groupData: Partial<Groups>): Promise<Groups>;
  updateGroup(id: string, groupData: Partial<Groups>): Promise<Groups>;
  deleteGroup(id: string): Promise<void>;
  
  // Relationship methods
  getGroupWithSchools(groupId: string): Promise<GroupsWithRelations | null>;
  getAllGroupsWithSchools(): Promise<GroupsWithRelations[]>;
}
