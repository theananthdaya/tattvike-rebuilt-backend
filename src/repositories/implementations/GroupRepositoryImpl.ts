import { supabase } from '@/lib/supabase';
import { GroupRepository } from '../interfaces/GroupRepository';
import { Groups, GroupsWithRelations } from '@/lib/types/dataModels';

export class GroupRepositoryImpl implements GroupRepository {
  async getAllGroups(): Promise<Groups[]> {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('*')
        .order('title', { ascending: true });

      if (error) {
        console.error('[GroupRepository] Error retrieving groups:', error);
        return [];
      }

      return data as Groups[];
    } catch (error) {
      console.error('[GroupRepository] Error retrieving groups:', error);
      return [];
    }
  }

  async getGroupById(id: string): Promise<Groups | null> {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[GroupRepository] Error retrieving group:', error);
        return null;
      }

      return data as Groups;
    } catch (error) {
      console.error('[GroupRepository] Error retrieving group:', error);
      return null;
    }
  }

  async getGroupByTitle(title: string): Promise<Groups | null> {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('*')
        .eq('title', title)
        .maybeSingle();

      if (error) {
        console.error('[GroupRepository] Error retrieving group by title:', error);
        return null;
      }
      return data as Groups | null;
    } catch (error) {
      console.error('[GroupRepository] Error retrieving group by title:', error);
      return null;
    }
  }

  async createGroup(groupData: Partial<Groups>): Promise<Groups> {
    try {
      const { data, error } = await supabase
        .from('groups')
        .insert([{
          ...groupData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[GroupRepository] Error creating group:', error);
        throw error;
      }

      return data as Groups;
    } catch (error) {
      console.error('[GroupRepository] Error creating group:', error);
      throw error;
    }
  }

  async updateGroup(id: string, groupData: Partial<Groups>): Promise<Groups> {
    try {
      const { data, error } = await supabase
        .from('groups')
        .update({
          ...groupData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('[GroupRepository] Error updating group:', error);
        throw error;
      }

      return data as Groups;
    } catch (error) {
      console.error('[GroupRepository] Error updating group:', error);
      throw error;
    }
  }

  async deleteGroup(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('groups')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('[GroupRepository] Error deleting group:', error);
        throw error;
      }
    } catch (error) {
      console.error('[GroupRepository] Error deleting group:', error);
      throw error;
    }
  }

  async getGroupWithSchools(groupId: string): Promise<GroupsWithRelations | null> {
    try {
      // Get group
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .select('*')
        .eq('id', groupId)
        .single();

      if (groupError) {
        if (groupError.code === 'PGRST116') return null;
        console.error('[GroupRepository] Error retrieving group:', groupError);
        return null;
      }

      // Get schools for this group
      const { data: schools, error: schoolsError } = await supabase
        .from('schools')
        .select('*')
        .eq('group_id', groupId)
        .order('title', { ascending: true });

      if (schoolsError) {
        console.error('[GroupRepository] Error retrieving schools for group:', schoolsError);
        return null;
      }

      return {
        ...group,
        schools: schools || []
      } as GroupsWithRelations;
    } catch (error) {
      console.error('[GroupRepository] Error retrieving group with schools:', error);
      return null;
    }
  }

  async getAllGroupsWithSchools(): Promise<GroupsWithRelations[]> {
    try {
      const { data: groups, error: groupsError } = await supabase
        .from('groups')
        .select('*')
        .order('title', { ascending: true });

      if (groupsError) {
        console.error('[GroupRepository] Error retrieving groups:', groupsError);
        return [];
      }

      // Get schools for each group
      const groupsWithSchools = await Promise.all(
        groups.map(async (group) => {
          const { data: schools, error: schoolsError } = await supabase
            .from('schools')
            .select('*')
            .eq('group_id', group.id)
            .order('title', { ascending: true });

          if (schoolsError) {
            console.error('[GroupRepository] Error retrieving schools for group:', group.id, schoolsError);
            return { ...group, schools: [] };
          }

          return {
            ...group,
            schools: schools || []
          };
        })
      );

      return groupsWithSchools as GroupsWithRelations[];
    } catch (error) {
      console.error('[GroupRepository] Error retrieving groups with schools:', error);
      return [];
    }
  }
}

export const groupRepository = new GroupRepositoryImpl();
