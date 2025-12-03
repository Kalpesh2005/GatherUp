import { View, Text, ScrollView, TextInput } from 'react-native';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { Link } from 'expo-router';
import { useState } from 'react';
import { showSuccess, showError } from '@/ui/Toast';

import { rw, rf, rSize } from '@/ui/responsive';

export default function Profile() {
  const { user, signOut } = useAuthContext();
  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');
  const [loading, setLoading] = useState(false);

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    location: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleProfileUpdate = () => {
    setLoading(true);
    // TODO: Connect to backend API
    setTimeout(() => {
      showSuccess('Profile Updated', 'Your profile has been updated successfully!');
      setLoading(false);
    }, 1000);
  };

  const handlePasswordChange = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showError('Password Mismatch', "New passwords don't match. Please try again.");
      return;
    }
    setLoading(true);
    // TODO: Connect to backend API
    setTimeout(() => {
      showSuccess('Password Updated', 'Your password has been changed successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setLoading(false);
    }, 1000);
  };

  if (!user) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ flex: 1, padding: spacing(2), alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.textMuted }}>Please log in to view your profile</Text>
          <Link href="/login" asChild>
            <Button title="Login" style={{ marginTop: spacing(2) }} />
          </Link>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: rw(95), maxWidth: 720, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(2) }}>
            <Text style={{ fontSize: rf(32), fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>Profile Settings</Text>
            <Text style={{ fontSize: rf(16), color: colors.textMuted }}>Manage your account settings and preferences</Text>
          </View>

          {/* Avatar Section */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(2), marginBottom: spacing(2) }}>
            <View style={{ width: rSize(80), height: rSize(80), borderRadius: rSize(40), backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: 'white', fontSize: rf(28), fontWeight: '800' }}>
                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: rf(20), fontWeight: '700', color: colors.text }}>{user.name}</Text>
              <View style={{ marginTop: spacing(0.5), alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, backgroundColor: colors.primary }}>
                <Text style={{ color: 'white', fontSize: rf(12), fontWeight: '700' }}>{user.role.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          {/* Tabs */}
          <View style={{ flexDirection: 'row', gap: spacing(1), marginBottom: spacing(2) }}>
            <Button
              variant={activeTab === 'profile' ? 'primary' : 'outline'}
              title="Profile Information"
              onPress={() => setActiveTab('profile')}
              style={{ flex: 1 }}
            />
            <Button
              variant={activeTab === 'security' ? 'primary' : 'outline'}
              title="Security"
              onPress={() => setActiveTab('security')}
              style={{ flex: 1 }}
            />
          </View>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <Card>
              <CardHeader title="Personal Information" subtitle="Update your personal details" />
              <View style={{ gap: spacing(2) }}>
                <View>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: rf(16) }}>👤 Full Name</Text>
                  <TextInput
                    value={profileData.name}
                    onChangeText={(text) => setProfileData({ ...profileData, name: text })}
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: rf(16) }}
                  />
                </View>
                <View>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: rf(16) }}>📧 Email</Text>
                  <TextInput
                    value={profileData.email}
                    onChangeText={(text) => setProfileData({ ...profileData, email: text })}
                    keyboardType="email-address"
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: rf(16) }}
                  />
                </View>
                <View>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: rf(16) }}>📱 Phone Number</Text>
                  <TextInput
                    value={profileData.phone}
                    onChangeText={(text) => setProfileData({ ...profileData, phone: text })}
                    keyboardType="phone-pad"
                    placeholder="+91 98765 43210"
                    placeholderTextColor={colors.textMuted}
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: rf(16) }}
                  />
                </View>
                <View>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: rf(16) }}>📍 Location</Text>
                  <TextInput
                    value={profileData.location}
                    onChangeText={(text) => setProfileData({ ...profileData, location: text })}
                    placeholder="Mumbai, Maharashtra"
                    placeholderTextColor={colors.textMuted}
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: rf(16) }}
                  />
                </View>
              </View>
              <CardFooter>
                <Button
                  title={loading ? 'Saving...' : 'Save Changes'}
                  onPress={handleProfileUpdate}
                  disabled={loading}
                />
              </CardFooter>
            </Card>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <Card>
              <CardHeader title="Change Password" subtitle="Update your password to keep your account secure" />
              <View style={{ gap: spacing(2) }}>
                <View>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5) }}>🔒 Current Password</Text>
                  <TextInput
                    value={passwordData.currentPassword}
                    onChangeText={(text) => setPasswordData({ ...passwordData, currentPassword: text })}
                    secureTextEntry
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                  />
                </View>
                <View>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5) }}>New Password</Text>
                  <TextInput
                    value={passwordData.newPassword}
                    onChangeText={(text) => setPasswordData({ ...passwordData, newPassword: text })}
                    secureTextEntry
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                  />
                </View>
                <View>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5) }}>Confirm New Password</Text>
                  <TextInput
                    value={passwordData.confirmPassword}
                    onChangeText={(text) => setPasswordData({ ...passwordData, confirmPassword: text })}
                    secureTextEntry
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                  />
                </View>
              </View>
              <CardFooter>
                <Button
                  title={loading ? 'Updating...' : 'Update Password'}
                  onPress={handlePasswordChange}
                  disabled={loading}
                />
              </CardFooter>
            </Card>
          )}

          {/* Sign Out */}
          <Card>
            <CardFooter>
              <Button variant="danger" title="Sign Out" onPress={signOut} />
            </CardFooter>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}

