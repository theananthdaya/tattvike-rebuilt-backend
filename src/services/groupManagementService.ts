import { groupRepository } from '@/repositories/implementations/GroupRepositoryImpl';
import { Groups, GroupsWithRelations } from '@/lib/types/dataModels';
import { UIGroupCreateRequest, UIGroupUpdateRequest, UIGroupSummary } from '@/lib/types/uiModels';
import { mapUiGroupCreateRequestToDbGroup, mapUiGroupUpdateRequestToDbGroup } from '@/lib/utils/dataMappers';

/**
 * Service for managing groups and organizations
 * Provides business logic for group CRUD operations and relationship management
 */

/**
 * Get all groups with their relationships
 */
export async function getAllGroupsWithRelations(): Promise<GroupsWithRelations[]> {
  try {
    return await groupRepository.getAllGroupsWithSchools();
  } catch (error) {
    console.error('[groupManagementService] Error getting groups with relations:', error);
    throw error;
  }
}

/**
 * Get a single group with its relationships
 */
export async function getGroupWithRelations(groupId: string): Promise<GroupsWithRelations | null> {
  try {
    return await groupRepository.getGroupWithSchools(groupId);
  } catch (error) {
    console.error('[groupManagementService] Error getting group with relations:', error);
    throw error;
  }
}

/**
 * Create a new group
 */
export async function createGroup(request: UIGroupCreateRequest): Promise<Groups> {
  try {
    // Validate request
    if (!request.title.trim()) {
      throw new Error('Group title is required');
    }

    // Create the group using data mapper
    const groupData = mapUiGroupCreateRequestToDbGroup(request);
    const group = await groupRepository.createGroup(groupData);

    return group;
  } catch (error) {
    console.error('[groupManagementService] Error creating group:', error);
    throw error;
  }
}

/**
 * Update a group
 */
export async function updateGroup(groupId: string, request: UIGroupUpdateRequest): Promise<Groups> {
  try {
    // Validate request
    if (request.title && !request.title.trim()) {
      throw new Error('Group title cannot be empty');
    }

    // Update the group using data mapper
    const groupData = mapUiGroupUpdateRequestToDbGroup(request);
    const group = await groupRepository.updateGroup(groupId, groupData);

    return group;
  } catch (error) {
    console.error('[groupManagementService] Error updating group:', error);
    throw error;
  }
}

/**
 * Delete a group
 */
export async function deleteGroup(groupId: string): Promise<void> {
  try {
    // Check if group has schools
    const groupWithSchools = await groupRepository.getGroupWithSchools(groupId);
    if (groupWithSchools && groupWithSchools.schools && groupWithSchools.schools.length > 0) {
      throw new Error('Cannot delete group with associated schools');
    }

    await groupRepository.deleteGroup(groupId);
  } catch (error) {
    console.error('[groupManagementService] Error deleting group:', error);
    throw error;
  }
}

/**
 * Get all group summaries for UI display
 */
export async function getAllGroupSummaries(): Promise<UIGroupSummary[]> {
  try {
    const groups = await groupRepository.getAllGroupsWithSchools();
    const summaries: UIGroupSummary[] = [];

    for (const group of groups) {
      const schoolCount = group.schools?.length || 0;
      
      // TODO: Implement student and teacher counting when profile repository is extended
      const totalStudents = 0;
      const totalTeachers = 0;

      summaries.push({
        id: group.id,
        title: group.title,
        schoolCount,
        totalStudents,
        totalTeachers,
        createdAt: group.created_at
      });
    }

    return summaries;
  } catch (error) {
    console.error('[groupManagementService] Error getting all group summaries:', error);
    throw error;
  }
}

/**
 * Get a single group summary
 */
export async function getGroupSummary(groupId: string): Promise<UIGroupSummary | null> {
  try {
    const group = await groupRepository.getGroupWithSchools(groupId);
    if (!group) return null;

    const schoolCount = group.schools?.length || 0;
    
    // TODO: Implement student and teacher counting when profile repository is extended
    const totalStudents = 0;
    const totalTeachers = 0;

    return {
      id: group.id,
      title: group.title,
      schoolCount,
      totalStudents,
      totalTeachers,
      createdAt: group.created_at
    };
  } catch (error) {
    console.error('[groupManagementService] Error getting group summary:', error);
    throw error;
  }
}
