import React from 'react';
import { View, StyleSheet } from 'react-native';

export interface DateTimePickerEvent {
  type: 'set' | 'dismissed';
  nativeEvent: {
    timestamp: number;
    utcOffset: number;
  };
}

export interface DateTimePickerProps {
  value: Date;
  mode?: 'date' | 'time' | 'datetime';
  display?: 'default' | 'spinner' | 'clock' | 'calendar';
  is24Hour?: boolean;
  onChange?: (event: DateTimePickerEvent, date?: Date) => void;
  style?: any;
}

const DateTimePickerWeb: React.FC<DateTimePickerProps> = ({
  value,
  mode = 'date',
  onChange,
}) => {
  const formatDateValue = (d: Date): string => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatTimeValue = (d: Date): string => {
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    const val = target.value;
    if (!val) return;

    const newDate = new Date(value);
    if (mode === 'date') {
      const [year, month, day] = val.split('-').map(Number);
      newDate.setFullYear(year, month - 1, day);
    } else if (mode === 'time') {
      const [hours, minutes] = val.split(':').map(Number);
      newDate.setHours(hours, minutes, 0, 0);
    }

    if (onChange) {
      onChange(
        {
          type: 'set',
          nativeEvent: { timestamp: newDate.getTime(), utcOffset: 0 },
        },
        newDate
      );
    }
  };

  return (
    <View style={styles.container}>
      <input
        type={mode === 'time' ? 'time' : 'date'}
        value={mode === 'time' ? formatTimeValue(value) : formatDateValue(value)}
        onChange={handleInputChange}
        style={{
          padding: '10px 14px',
          fontSize: '15px',
          fontFamily: 'inherit',
          borderRadius: '10px',
          border: '1.5px solid #6366F1',
          outline: 'none',
          backgroundColor: '#FFFFFF',
          color: '#0F172A',
          width: '100%',
          marginTop: '8px',
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    width: '100%',
  },
});

export default DateTimePickerWeb;
