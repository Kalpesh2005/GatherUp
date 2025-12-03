import { View, Text, Pressable, ScrollView } from 'react-native';
import { useState } from 'react';
import { colors, spacing } from '@/ui/theme';
import { rw } from '@/ui/responsive';
import { api } from '@/lib/api';
import { Card, CardHeader } from '@/ui/Card';

export default function TestConnection() {
  const [results, setResults] = useState<any[]>([]);
  const [testing, setTesting] = useState(false);

  const addResult = (test: string, status: 'success' | 'error', message: string) => {
    setResults((prev) => [...prev, { test, status, message, time: new Date().toLocaleTimeString() }]);
  };

  const runTests = async () => {
    setResults([]);
    setTesting(true);

    // Test 1: Health Check
    try {
      const response = await api.get('/health');
      addResult('Health Check', 'success', `Status: ${response.data.status}`);
    } catch (error: any) {
      addResult('Health Check', 'error', error.message || 'Failed to connect');
    }

    // Test 2: Get Events
    try {
      const response = await api.get('/events');
      addResult('Get Events', 'success', `Found ${response.data.events?.length || 0} events`);
    } catch (error: any) {
      addResult('Get Events', 'error', error.message || 'Failed to fetch events');
    }

    // Test 3: Check Base URL
    addResult('Base URL', 'success', api.defaults.baseURL || 'Not set');

    setTesting(false);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: spacing(2), width: '100%', maxWidth: 1024, alignSelf: 'center' }}>
        <View style={{ marginBottom: spacing(3) }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
            Connection Test
          </Text>
          <Text style={{ fontSize: 16, color: colors.textMuted }}>Test backend connectivity</Text>
        </View>

        <Card style={{ marginBottom: spacing(2) }}>
          <CardHeader title="Backend Configuration" />
          <View style={{ gap: spacing(1) }}>
            <View>
              <Text style={{ fontSize: 14, color: colors.textMuted }}>Base URL:</Text>
              <Text style={{ fontSize: 16, color: colors.text, fontWeight: '600' }}>{api.defaults.baseURL}</Text>
            </View>
            <View>
              <Text style={{ fontSize: 14, color: colors.textMuted }}>Timeout:</Text>
              <Text style={{ fontSize: 16, color: colors.text, fontWeight: '600' }}>{api.defaults.timeout}ms</Text>
            </View>
          </View>
        </Card>

        <Pressable
          onPress={runTests}
          disabled={testing}
          style={{
            backgroundColor: testing ? colors.surfaceAlt : colors.primary,
            padding: spacing(2),
            borderRadius: 12,
            alignItems: 'center',
            marginBottom: spacing(2),
          }}
        >
          <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>
            {testing ? 'Testing...' : 'Run Connection Tests'}
          </Text>
        </Pressable>

        {results.length > 0 && (
          <Card>
            <CardHeader title="Test Results" subtitle={`${results.length} tests completed`} />
            <View style={{ gap: spacing(1.5) }}>
              {results.map((result, index) => (
                <View
                  key={index}
                  style={{
                    padding: spacing(1.5),
                    backgroundColor: result.status === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    borderRadius: 8,
                    borderLeftWidth: 4,
                    borderLeftColor: result.status === 'success' ? '#22C55E' : '#EF4444',
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing(0.5) }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{result.test}</Text>
                    <Text style={{ fontSize: 12, color: colors.textMuted }}>{result.time}</Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 14,
                      color: result.status === 'success' ? '#22C55E' : '#EF4444',
                      fontWeight: '600',
                    }}
                  >
                    {result.status === 'success' ? '✅ ' : '❌ '}
                    {result.message}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        <View style={{ marginTop: spacing(3), padding: spacing(2), backgroundColor: colors.surfaceAlt, borderRadius: 12 }}>
          <Text style={{ fontSize: 14, color: colors.textMuted, lineHeight: 20 }}>
            <Text style={{ fontWeight: '700', color: colors.text }}>Troubleshooting Tips:</Text>
            {'\n\n'}
            1. Make sure backend is running on port 4000
            {'\n'}
            2. Check console logs for detailed error messages
            {'\n'}
            3. Verify MongoDB is connected
            {'\n'}
            4. For device testing, use your computer's IP address instead of localhost
            {'\n'}
            5. Check firewall settings
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
