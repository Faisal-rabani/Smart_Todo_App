import React from 'react';
import {
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { FilterOption } from '../types/task';

interface FilterBarProps {
  selectedFilter: FilterOption;
  onSelectFilter: (filter: FilterOption) => void;
  style?: ViewStyle;
}

interface FilterItem {
  id: FilterOption;
  label: string;
  count?: number;
}

const FILTER_ITEMS: FilterItem[] = [
  { id: 'all', label: 'All Tasks' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'high', label: '🔴 High Priority' },
  { id: 'medium', label: '🟠 Medium' },
  { id: 'low', label: '🟢 Low' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedFilter,
  onSelectFilter,
  style,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.container, style]}
    >
      {FILTER_ITEMS.map((item) => {
        const isSelected = selectedFilter === item.id;
        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.7}
            onPress={() => onSelectFilter(item.id)}
            style={[
              styles.pill,
              isSelected && styles.pillActive,
            ]}
          >
            <Text
              style={[
                styles.pillText,
                isSelected && styles.pillTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    flexDirection: 'row',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  pillText: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: Colors.textInverse,
  },
});
