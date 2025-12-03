import { useState } from 'react';
import { View, Text, ScrollView, Alert, TextInput, Image, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Task } from '../src/features/vendors/types/vendor.types';

export default function TaskDetail() {
  const { id, vendorId } = useLocalSearchParams<{ id: string; vendorId?: string }>();
  const router = useRouter();
  const { user } = useAuthContext();
  const queryClient = useQueryClient();

  const [photos, setPhotos] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // Determine which vendor's tasks to load
  const { data: vendors } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => VendorsAPI.list(),
    enabled: !vendorId,
  });

  const myVendor = vendors?.find((v: any) => v.user?._id === user?._id || v.user === user?._id);
  const effectiveVendorId = (vendorId as string) || myVendor?._id || myVendor?.id || '';

  const { data: tasks } = useQuery({
    queryKey: ['vendor-tasks', effectiveVendorId],
    queryFn: () => VendorsAPI.getTasks(effectiveVendorId),
    enabled: !!effectiveVendorId,
  });

  const task = tasks?.find((t: Task) => (t._id || t.id) === id);

  const completeMutation = useMutation({
    mutationFn: (data: { photos: string[]; notes: string }) =>
      VendorsAPI.submitTaskCompletion(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendor-tasks', myVendor?._id || myVendor?.id] });
      queryClient.invalidateQueries({ queryKey: ['vendor-dashboard'] });
      Alert.alert('Success', 'Task completed successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to complete task');
    },
  });

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'We need access to your photos to upload proof.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      // In a real app, you would upload these images to a server and get URLs
      // For now, we'll use the local URIs
      const newPhotos = result.assets.map((asset) => asset.uri);
      setPhotos([...photos, ...newPhotos]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'We need access to your camera to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhotos([...photos, result.assets[0].uri]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleComplete = () => {
    if (photos.length === 0) {
      Alert.alert('Validation Error', 'Please upload at least one photo as proof of completion.');
      return;
    }

    completeMutation.mutate({
      photos,
      notes: notes.trim(),
    });
  };

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!task) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.textMuted }}>Task not found</Text>
        </View>
      </ScrollView>
    );
  }

  const eventTitle = typeof task.eventId === 'object' && task.eventId?.title ? task.eventId.title : 'Event';
  const isVendor = !vendorId && myVendor && (task.vendorId?._id === myVendor._id || task.vendorId === myVendor._id);
  const canComplete = isVendor && (task.status === 'in_progress' || task.status === 'accepted');

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: '100%', maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          <View style={{ marginBottom: spacing(1) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text }}>{task.title}</Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>{eventTitle}</Text>
          </View>

          {/* Task Details */}
          <Card>
            <CardHeader title="Task Details" />
            <View style={{ gap: spacing(2) }}>
              <View>
                <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: spacing(0.5) }}>Description</Text>
                <Text style={{ color: colors.text, fontSize: 16 }}>{task.description}</Text>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View>
                  <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: spacing(0.5) }}>Assigned</Text>
                  <Text style={{ color: colors.text, fontSize: 14 }}>{formatDate(task.assignedDate)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: spacing(0.5) }}>Due Date</Text>
                  <Text style={{ color: colors.text, fontSize: 14 }}>{formatDate(task.dueDate)}</Text>
                </View>
              </View>

              <View>
                <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: spacing(0.5) }}>Status</Text>
                <View
                  style={{
                    backgroundColor:
                      task.status === 'completed'
                        ? colors.success
                        : task.status === 'in_progress'
                          ? colors.secondary
                          : task.status === 'rejected'
                            ? colors.danger
                            : colors.warning,
                    paddingHorizontal: spacing(1),
                    paddingVertical: spacing(0.5),
                    borderRadius: 8,
                    alignSelf: 'flex-start',
                  }}
                >
                  <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>
                    {task.status.replace('_', ' ').toUpperCase()}
                  </Text>
                </View>
              </View>
            </View>
          </Card>

          {/* Completion Proof (if completed) */}
          {task.completionProof && (
            <Card>
              <CardHeader title="Completion Proof" />
              <View style={{ gap: spacing(2) }}>
                {task.completionProof.photos && task.completionProof.photos.length > 0 && (
                  <View>
                    <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: spacing(1) }}>
                      Photos ({task.completionProof.photos.length})
                    </Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', gap: spacing(1) }}>
                        {task.completionProof.photos.map((photo: string, index: number) => (
                          <Image
                            key={index}
                            source={{ uri: photo }}
                            style={{ width: 150, height: 150, borderRadius: 8 }}
                          />
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                )}
                {task.completionProof.notes && (
                  <View>
                    <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: spacing(0.5) }}>Notes</Text>
                    <Text style={{ color: colors.text, fontSize: 14 }}>{task.completionProof.notes}</Text>
                  </View>
                )}
                <View>
                  <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: spacing(0.5) }}>
                    Completed At
                  </Text>
                  <Text style={{ color: colors.text, fontSize: 14 }}>
                    {formatDate(task.completionProof.completedAt)}
                  </Text>
                </View>
              </View>
            </Card>
          )}

          {/* Complete Task Form (for vendors) */}
          {canComplete && !task.completionProof && (
            <Card>
              <CardHeader title="Complete Task" subtitle="Upload proof of completion" />
              <View style={{ gap: spacing(2) }}>
                <View>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: spacing(1) }}>
                    Upload Photos *
                  </Text>
                  <View style={{ flexDirection: 'row', gap: spacing(1), marginBottom: spacing(1) }}>
                    <Button variant="outline" title="📷 Take Photo" onPress={takePhoto} style={{ flex: 1 }} />
                    <Button variant="outline" title="🖼️ Choose from Gallery" onPress={pickImage} style={{ flex: 1 }} />
                  </View>

                  {photos.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', gap: spacing(1) }}>
                        {photos.map((photo, index) => (
                          <View key={index} style={{ position: 'relative' }}>
                            <Image source={{ uri: photo }} style={{ width: 100, height: 100, borderRadius: 8 }} />
                            <Pressable
                              style={{
                                position: 'absolute',
                                top: -8,
                                right: -8,
                                backgroundColor: colors.danger,
                                borderRadius: 12,
                                width: 24,
                                height: 24,
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                              onPress={() => removePhoto(index)}
                            >
                              <MaterialIcons name="close" size={16} color="white" />
                            </Pressable>
                          </View>
                        ))}
                      </View>
                    </ScrollView>
                  )}
                </View>

                <View>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: spacing(0.5) }}>
                    Notes (Optional)
                  </Text>
                  <TextInput
                    style={{
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                      borderRadius: 8,
                      padding: spacing(1.5),
                      color: colors.text,
                      fontSize: 16,
                      minHeight: 100,
                      textAlignVertical: 'top',
                    }}
                    placeholder="Add any additional notes about the completion..."
                    placeholderTextColor={colors.textMuted}
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    numberOfLines={4}
                  />
                </View>

                <Button
                  title="Submit Completion"
                  onPress={handleComplete}
                  disabled={completeMutation.isPending || photos.length === 0}
                />
              </View>
            </Card>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

