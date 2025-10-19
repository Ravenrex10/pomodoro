import React, { useEffect, useRef, useState } from 'react';
import { Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function Index() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('work');
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [durations, setDurations] = useState({
    work: 25,
    shortBreak: 5,
    longBreak: 15
  });

  const [tempDurations, setTempDurations] = useState(durations);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            handleTimerComplete();
          } else {
            setMinutes(m => m - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(s => s - 1);
        }
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, minutes, seconds]);

  const handleTimerComplete = () => {
    setIsActive(false);
    
    if (mode === 'work') {
      const newCycles = cyclesCompleted + 1;
      setCyclesCompleted(newCycles);
      
      if (newCycles % 4 === 0) {
        switchMode('longBreak');
      } else {
        switchMode('shortBreak');
      }
    } else {
      switchMode('work');
    }
  };

  const switchMode = (newMode: 'work' | 'shortBreak' | 'longBreak') => {
    setMode(newMode);
    setMinutes(durations[newMode]);
    setSeconds(0);
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setMinutes(durations[mode as keyof typeof durations]);
    setSeconds(0);
  };

  const openSettings = () => {
    setTempDurations(durations);
    setShowSettings(true);
  };

  const saveSettings = () => {
    const newDurations = {
      work: Math.max(1, Math.min(120, tempDurations.work)),
      shortBreak: Math.max(1, Math.min(60, tempDurations.shortBreak)),
      longBreak: Math.max(1, Math.min(60, tempDurations.longBreak))
    };
    
    setDurations(newDurations);
    setMinutes(newDurations[mode as keyof typeof newDurations]);
    setSeconds(0);
    setIsActive(false);
    setShowSettings(false);
  };

  const cancelSettings = () => {
    setTempDurations(durations);
    setShowSettings(false);
  };

  const formatTime = (mins: number, secs: number) => {
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getModeColor = () => {
    switch (mode) {
      case 'work':
        return '#ef4444';
      case 'shortBreak':
        return '#10b981';
      case 'longBreak':
        return '#3b82f6';
      default:
        return '#ef4444';
    }
  };

  const getModeLabel = () => {
    switch (mode) {
      case 'work':
        return 'Focus Time';
      case 'shortBreak':
        return 'Short Break';
      case 'longBreak':
        return 'Long Break';
      default:
        return 'Focus Time';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: getModeColor() }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Pomodoro Timer</Text>
        <Text style={styles.cycles}>Cycles: {cyclesCompleted}</Text>
      </View>

      <TouchableOpacity 
        style={styles.settingsButton}
        onPress={openSettings}
      >
        <Text style={styles.settingsButtonText}>⚙️ Settings</Text>
      </TouchableOpacity>

      <View style={styles.modeSelector}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'work' && styles.modeButtonActive]}
          onPress={() => {
            if (!isActive) switchMode('work');
          }}
        >
          <Text style={styles.modeButtonText}>Work</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'shortBreak' && styles.modeButtonActive]}
          onPress={() => {
            if (!isActive) switchMode('shortBreak');
          }}
        >
          <Text style={styles.modeButtonText}>Short Break</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'longBreak' && styles.modeButtonActive]}
          onPress={() => {
            if (!isActive) switchMode('longBreak');
          }}
        >
          <Text style={styles.modeButtonText}>Long Break</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.timerContainer}>
        <Text style={styles.modeLabel}>{getModeLabel()}</Text>
        <Text style={styles.timer}>{formatTime(minutes, seconds)}</Text>
        
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleTimer}
          >
            <Text style={styles.controlButtonText}>
              {isActive ? 'Pause' : 'Start'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.controlButton, styles.resetButton]}
            onPress={resetTimer}
          >
            <Text style={styles.controlButtonText}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Focus for {durations.work} minutes, then take a break
        </Text>
        <Text style={styles.footerText}>
          Every 4 cycles, enjoy a longer break
        </Text>
      </View>

      <Modal
        visible={showSettings}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelSettings}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Timer Settings</Text>
            
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Work Duration</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  value={String(tempDurations.work)}
                  onChangeText={(text) => {
                    const num = parseInt(text) || 1;
                    setTempDurations({...tempDurations, work: num});
                  }}
                  maxLength={3}
                />
                <Text style={styles.inputSuffix}>min</Text>
              </View>
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Short Break</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  value={String(tempDurations.shortBreak)}
                  onChangeText={(text) => {
                    const num = parseInt(text) || 1;
                    setTempDurations({...tempDurations, shortBreak: num});
                  }}
                  maxLength={2}
                />
                <Text style={styles.inputSuffix}>min</Text>
              </View>
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Long Break</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  value={String(tempDurations.longBreak)}
                  onChangeText={(text) => {
                    const num = parseInt(text) || 1;
                    setTempDurations({...tempDurations, longBreak: num});
                  }}
                  maxLength={2}
                />
                <Text style={styles.inputSuffix}>min</Text>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={cancelSettings}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={saveSettings}
              >
                <Text style={[styles.modalButtonText, styles.saveButtonText]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  cycles: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  settingsButton: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    marginBottom: 20,
  },
  settingsButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  modeSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
    gap: 10,
  },
  modeButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  modeButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  modeButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  timerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 30,
    padding: 40,
    alignItems: 'center',
    marginBottom: 40,
  },
  modeLabel: {
    fontSize: 20,
    color: 'white',
    marginBottom: 20,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  timer: {
    fontSize: 80,
    fontWeight: 'bold',
    color: 'white',
    fontVariant: ['tabular-nums'],
    marginBottom: 30,
  },
  controls: {
    flexDirection: 'row',
    gap: 15,
  },
  controlButton: {
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 50,
    minWidth: 120,
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  controlButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  footer: {
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 30,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 24,
    textAlign: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  settingLabel: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    minWidth: 60,
    textAlign: 'center',
  },
  inputSuffix: {
    fontSize: 16,
    color: '#6b7280',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
  },
  saveButton: {
    backgroundColor: '#ef4444',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
  },
  saveButtonText: {
    color: 'white',
  },
});