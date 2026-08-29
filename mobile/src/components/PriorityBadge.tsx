import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { TaskPriority } from '../types/task';

interface PriorityBadgeProps {
  priority: TaskPriority;
  size?: 'small' | 'medium';
  style?: ViewStyle;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'small',
  style,
}) => {
  const getBadgeConfig = () => {
    switch (priority) {
      case 'high':
        return {
          label: 'High',
          color: Colors.priorityHigh,
          bg: Colors.priorityHighBg,
          border: Colors.priorityHighBorder,
          dotColor: Colors.priorityHigh,
        };
      case 'medium':
        return {
          label: 'Medium',
          color: Colors.priorityMedium,
          bg: Colors.priorityMediumBg,
          border: Colors.priorityMediumBorder,
          dotColor: Colors.priorityMedium,
        };
      case 'low':
      default:
        return {
          label: 'Low',
          color: Colors.priorityLow,
          bg: Colors.priorityLowBg,
          border: Colors.priorityLowBorder,
          dotColor: Colors.priorityLow,
        };
    }
  };

  const config = getBadgeConfig();
  const isSmall = size === 'small';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
          paddingVertical: isSmall ? 3 : 5,
          paddingHorizontal: isSmall ? 8 : 12,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.dot,
          {
            backgroundColor: config.dotColor,
            width: isSmall ? 6 : 8,
            height: isSmall ? 6 : 8,
          },
        ]}
      />
      <Text
        style={[
          styles.text,
          {
            color: config.color,
            fontSize: isSmall ? 10 : 12,
          },
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    borderRadius: 4,
    marginRight: 5,
  },
  text: {
    ...Typography.badge,
  },
});
