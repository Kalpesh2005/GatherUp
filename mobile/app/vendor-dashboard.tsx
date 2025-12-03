import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, RefreshControl } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { MaterialIcons } from '@expo/vector-icons';
import { Task } from '@/src/features/vendors/types/vendor.types';

export default function VendorDashboard() {
  const router = useRouter();
  const { user } = useAuthContext();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'completed'>('pending');

  // Find vendor associated with current user
  const { data: vendors } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => VendorsAPI.list(),
    enabled: !!user,
  });

  const myVendor = vendors?.find((v: any) => v.user?._id === user?._id || v.user === user?._id);

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['vendor-tasks', myVendor?._id || myVendor?.id],
    queryFn: () => VendorsAPI.getTasks(myVendor?._id || myVendor?.id || ''),
    enabled: !!myVendor,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: string }) =>
      VendorsAPI.updateTaskStatus(taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendor-tasks', myVendor?._id || myVendor?.id] });
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update task status');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['vendors'] });
    await queryClient.invalidateQueries({ queryKey: ['vendor-tasks', myVendor?._id || myVendor?.id] });
    setRefreshing(false);
  };

  const handleAccept = (taskId: string) => {
    Alert.alert('Accept Task', 'Are you sure you want to accept this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Accept',
        onPress: () => updateStatusMutation.mutate({ taskId, status: 'accepted' }),
      },
    ]);
  };

  const handleReject = (taskId: string) => {
    Alert.alert('Reject Task', 'Are you sure you want to reject this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: () => updateStatusMutation.mutate({ taskId, status: 'rejected' }),
      },
    ]);
  };

  const handleStart = (taskId: string) => {
    updateStatusMutation.mutate({ taskId, status: 'in_progress' });
  };

  const filteredTasks = tasks?.filter((task: Task) => {
    if (activeTab === 'pending') {
      return task.status === 'pending' || task.status === 'accepted';
    }
    if (activeTab === 'active') {
      return task.status === 'in_progress';
    }
    if (activeTab === 'completed') {
      return task.status === 'completed';
    }
    return false;
  }) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'in_progress':
        return colors.secondary;
      case 'accepted':
        return colors.primary;
      case 'rejected':
        return colors.danger;
      case 'pending':
      default:
        return colors.warning;
    }
  };

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!myVendor) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
          <MaterialIcons name="store" size={64} color={colors.textMuted} style={{ marginBottom: spacing(2) }} />
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: spacing(1), textAlign: 'center' }}>
            No Vendor Account Found
          </Text>
          <Text style={{ color: colors.textMuted, textAlign: 'center', marginBottom: spacing(2) }}>
            Your account is not linked to any vendor. Please contact an organizer to set up your vendor account.
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: '100%', maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
              Vendor Dashboard
            </Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>
              {myVendor.name} • {myVendor.type.charAt(0).toUpperCase() + myVendor.type.slice(1)}
            </Text>
          </View>

          {/* Stats */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) }}>
            <View style={{ flex: 1, minWidth: 150, backgroundColor: colors.surface, borderRadius: 12, padding: spacing(2), borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: spacing(0.5) }}>Pending Tasks</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text }}>
                {tasks?.filter((t: Task) => t.status === 'pending' || t.status === 'accepted').length || 0}
              </Text>
            </View>
            <View style={{ flex: 1, minWidth: 150, backgroundColor: colors.surface, borderRadius: 12, padding: spacing(2), borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: spacing(0.5) }}>In Progress</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text }}>
                {tasks?.filter((t: Task) => t.status === 'in_progress').length || 0}
              </Text>
            </View>
            <View style={{ flex: 1, minWidth: 150, backgroundColor: colors.surface, borderRadius: 12, padding: spacing(2), borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: spacing(0.5) }}>Completed</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text }}>
                {tasks?.filter((t: Task) => t.status === 'completed').length || 0}
              </Text>
            </View>
          </View>

          {/* Tabs */}
          <View style={{ flexDirection: 'row', gap: spacing(1) }}>
            <Button
              variant={activeTab === 'pending' ? 'primary' : 'outline'}
              title="Pending"
              onPress={() => setActiveTab('pending')}
              style={{ flex: 1 }}
            />
            <Button
              variant={activeTab === 'active' ? 'primary' : 'outline'}
              title="Active"
              onPress={() => setActiveTab('active')}
              style={{ flex: 1 }}
            />
            <Button
              variant={activeTab === 'completed' ? 'primary' : 'outline'}
              title="Completed"
              onPress={() => setActiveTab('completed')}
              style={{ flex: 1 }}
            />
          </View>

          {/* Tasks List */}
          {isLoading ? (
            <Card>
              <View style={{ padding: spacing(2), alignItems: 'center' }}>
                <Text style={{ color: colors.textMuted }}>Loading tasks...</Text>
              </View>
            </Card>
          ) : filteredTasks.length > 0 ? (
            <View style={{ gap: spacing(2) }}>
              {filteredTasks.map((task: Task) => {
                const taskId = task._id || task.id || '';
                const eventTitle = typeof task.eventId === 'object' && task.eventId?.title
                  ? task.eventId.title
                  : 'Event';
                return (
                  <Card key={taskId}>
                    <View style={{ gap: spacing(1.5) }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18 }}>
                            {task.title}
                          </Text>
                          <Text style={{ color: colors.textMuted, fontSize: 14, marginTop: spacing(0.25) }}>
                            {eventTitle}
                          </Text>
                        </View>
                        <View
                          style={{
                            backgroundColor: getStatusColor(task.status),
                            paddingHorizontal: spacing(1),
                            paddingVertical: spacing(0.5),
                            borderRadius: 8,
                          }}
                        >
                          <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>
                            {task.status.replace('_', ' ').toUpperCase()}
                          </Text>
                        </View>
                      </View>

                      <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
                        {task.description}
                      </Text>

                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          paddingTop: spacing(1),
                          borderTopWidth: 1,
                          borderColor: colors.border,
                        }}
                      >
                        <View>
                          <Text style={{ color: colors.textMuted, fontSize: 12 }}>Due Date</Text>
                          <Text style={{ color: colors.text, fontSize: 14 }}>
                            {formatDate(task.dueDate)}
                          </Text>
                        </View>
                      </View>

                      {/* Action Buttons */}
                      <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(1), flexWrap: 'wrap' }}>
                        {task.status === 'pending' && (
                          <>
                            <Button
                              variant="success"
                              title="Accept"
                              onPress={() => handleAccept(taskId)}
                              style={{ flex: 1, minWidth: 100 }}
                            />
                            <Button
                              variant="danger"
                              title="Reject"
                              onPress={() => handleReject(taskId)}
                              style={{ flex: 1, minWidth: 100 }}
                            />
                          </>
                        )}
                        {task.status === 'accepted' && (
                          <Button
                            variant="primary"
                            title="Start Task"
                            onPress={() => handleStart(taskId)}
                            style={{ flex: 1 }}
                          />
                        )}
                        {task.status === 'in_progress' && (
                          <Link href={`/task/${taskId}`} asChild>
                            <Button variant="primary" title="Complete Task" style={{ flex: 1 }} />
                          </Link>
                        )}
                        <Link href={`/task/${taskId}`} asChild>
                          <Button variant="outline" title="View Details" style={{ flex: 1, minWidth: 100 }} />
                        </Link>
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>
          ) : (
            <Card>
              <View style={{ padding: spacing(2), alignItems: 'center' }}>
                <MaterialIcons name="assignment" size={48} color={colors.textMuted} style={{ marginBottom: spacing(1) }} />
                <Text style={{ color: colors.textMuted, textAlign: 'center' }}>
                  No {activeTab} tasks found.
                </Text>
              </View>
            </Card>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

