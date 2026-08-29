import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {
  HomeIcon,
  CalendarIcon,
  PlusIcon,
  LayersIcon,
  UserIcon,
} from './Icons';
import { Colors } from '../constants/colors';

export type NavTab = 'home' | 'schedule' | 'filters' | 'profile';

interface FloatingNavBarProps {
  activeTab: NavTab;
  onTabSelect: (tab: NavTab) => void;
  onAddTask: () => void;
  style?: ViewStyle;
}

export const FloatingNavBar: React.FC<FloatingNavBarProps> = ({
  activeTab,
  onTabSelect,
  onAddTask,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.navPill}>
        {/* Home Tab */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onTabSelect('home')}
          style={[styles.tabButton, activeTab === 'home' && styles.activeTabHighlight]}
        >
          <HomeIcon
            size={22}
            color={activeTab === 'home' ? '#F59E0B' : '#94A3B8'}
          />
        </TouchableOpacity>

        {/* Schedule / Calendar Tab */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onTabSelect('schedule')}
          style={[styles.tabButton, activeTab === 'schedule' && styles.activeTabHighlight]}
        >
          <CalendarIcon
            size={22}
            color={activeTab === 'schedule' ? '#F59E0B' : '#94A3B8'}
          />
        </TouchableOpacity>

        {/* Center Prominent Yellow FAB + */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onAddTask}
          style={styles.centerFab}
        >
          <PlusIcon size={26} color="#0F172A" />
        </TouchableOpacity>

        {/* Layers / Filters Tab */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onTabSelect('filters')}
          style={[styles.tabButton, activeTab === 'filters' && styles.activeTabHighlight]}
        >
          <LayersIcon
            size={22}
            color={activeTab === 'filters' ? '#F59E0B' : '#94A3B8'}
          />
        </TouchableOpacity>

        {/* Profile Tab */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onTabSelect('profile')}
          style={[styles.tabButton, activeTab === 'profile' && styles.activeTabHighlight]}
        >
          <UserIcon
            size={22}
            color={activeTab === 'profile' ? '#F59E0B' : '#94A3B8'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    zIndex: 100,
    pointerEvents: 'box-none',
  },
  navPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E293B',
    borderRadius: 36,
    paddingHorizontal: 14,
    paddingVertical: 10,
    width: '100%',
    maxWidth: 340,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabButton: {
    padding: 10,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
    minHeight: 44,
  },
  activeTabHighlight: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  centerFab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.featuredYellow,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.featuredYellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
    marginHorizontal: 4,
  },
});
