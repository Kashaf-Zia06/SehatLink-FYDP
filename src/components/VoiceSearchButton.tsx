import React, { useState, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

interface Props {
  onResult: (text: string) => void;
}

export default function VoiceSearchButton({ onResult }: Props) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const pulse = React.useRef(new Animated.Value(1)).current;

  // Pulse animation when listening
  useEffect(() => {
    if (listening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.2, duration: 600, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1.0, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulse.setValue(1);
    }
  }, [listening]);

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results?.[0]?.transcript ?? '';
    setTranscript(text);
  });

  useSpeechRecognitionEvent('end', () => {
    setListening(false);
    if (transcript.trim()) {
      onResult(transcript.trim());
      setTranscript('');
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    setListening(false);
    setTranscript('');
    if (event.error !== 'aborted') {
      Alert.alert(
        'Voice Search Error',
        'Could not understand. Please try again.',
        [{ text: 'OK' }]
      );
    }
  });

  const startListening = async () => {
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission Required',
        'Microphone permission is needed for voice search.',
        [{ text: 'OK' }]
      );
      return;
    }

    setTranscript('');
    setListening(true);

    ExpoSpeechRecognitionModule.start({
      lang: 'ur-PK',          // Urdu — also recognizes English words
      interimResults: true,
      continuous: false,
    });
  };

  const stopListening = () => {
    ExpoSpeechRecognitionModule.stop();
    setListening(false);
  };

  return (
    <View style={styles.wrapper}>
      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <TouchableOpacity
          style={[styles.btn, listening && styles.btnActive]}
          onPress={listening ? stopListening : startListening}
          activeOpacity={0.85}
        >
          <Text style={styles.icon}>{listening ? '⏹' : '🎙️'}</Text>
        </TouchableOpacity>
      </Animated.View>

      {listening && (
        <View style={styles.listeningBox}>
          <ActivityIndicator size="small" color="#DC2626" style={{ marginRight: 6 }} />
          <Text style={styles.listeningText}>
            {transcript || 'Bol rahe hain... (Urdu / English)'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  btn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  btnActive: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
  },
  icon: {
    fontSize: 24,
  },
  listeningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 8,
    maxWidth: 280,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  listeningText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
    flex: 1,
  },
});
