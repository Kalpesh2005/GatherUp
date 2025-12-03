import { Alert } from 'react-native';

export const showSuccess = (title: string, message?: string) => {
  Alert.alert(
    `✅ ${title}`,
    message || '',
    [{ text: 'OK', style: 'default' }],
    { cancelable: true }
  );
};

export const showError = (title: string, message?: string) => {
  Alert.alert(
    `❌ ${title}`,
    message || '',
    [{ text: 'OK', style: 'cancel' }],
    { cancelable: true }
  );
};

export const showInfo = (title: string, message?: string) => {
  Alert.alert(
    `ℹ️ ${title}`,
    message || '',
    [{ text: 'OK', style: 'default' }],
    { cancelable: true }
  );
};

export const showWarning = (title: string, message?: string) => {
  Alert.alert(
    `⚠️ ${title}`,
    message || '',
    [{ text: 'OK', style: 'default' }],
    { cancelable: true }
  );
};
