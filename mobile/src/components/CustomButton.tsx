import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'danger'
  | 'ghost'
  | 'yellow';
export type ButtonSize = 'small' | 'medium' | 'large';

interface CustomButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  disabled,
  ...rest
}) => {
  const getContainerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = { ...styles.base };

    // Size styling
    switch (size) {
      case 'small':
        baseStyle.paddingVertical = 9;
        baseStyle.paddingHorizontal = 16;
        baseStyle.borderRadius = 10;
        break;
      case 'large':
        baseStyle.paddingVertical = 16;
        baseStyle.paddingHorizontal = 24;
        baseStyle.borderRadius = 16;
        break;
      case 'medium':
      default:
        baseStyle.paddingVertical = 14;
        baseStyle.paddingHorizontal = 20;
        baseStyle.borderRadius = 14;
        break;
    }

    // Variant styling
    switch (variant) {
      case 'secondary':
        baseStyle.backgroundColor = Colors.surface;
        break;
      case 'outline':
        baseStyle.backgroundColor = '#FFFFFF';
        baseStyle.borderWidth = 1.5;
        baseStyle.borderColor = Colors.border;
        break;
      case 'yellow':
        baseStyle.backgroundColor = Colors.featuredYellow;
        break;
      case 'danger':
        baseStyle.backgroundColor = Colors.error;
        break;
      case 'ghost':
        baseStyle.backgroundColor = 'transparent';
        baseStyle.shadowOpacity = 0;
        baseStyle.elevation = 0;
        break;
      case 'primary':
      default:
        baseStyle.backgroundColor = Colors.brandPrimary;
        break;
    }

    if (disabled || loading) {
      baseStyle.opacity = 0.6;
    }

    return baseStyle;
  };

  const getTextStyle = (): TextStyle => {
    let textColor = Colors.textInverse;

    switch (variant) {
      case 'secondary':
        textColor = Colors.textPrimary;
        break;
      case 'outline':
        textColor = Colors.textPrimary;
        break;
      case 'ghost':
        textColor = Colors.brandBlue;
        break;
      case 'yellow':
        textColor = '#1E293B';
        break;
      case 'danger':
      case 'primary':
      default:
        textColor = Colors.textInverse;
        break;
    }

    let fontSize = 15;
    if (size === 'small') fontSize = 13;
    if (size === 'large') fontSize = 16;

    return {
      ...Typography.button,
      fontSize,
      fontWeight: '700',
      color: textColor,
    };
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      style={[getContainerStyle(), style]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            variant === 'outline' || variant === 'ghost'
              ? Colors.brandBlue
              : variant === 'yellow'
              ? '#1E293B'
              : Colors.textInverse
          }
        />
      ) : (
        <>
          {leftIcon && <>{leftIcon}</>}
          <Text
            style={[
              getTextStyle(),
              leftIcon ? { marginLeft: 8 } : undefined,
              rightIcon ? { marginRight: 8 } : undefined,
              textStyle,
            ]}
          >
            {title}
          </Text>
          {rightIcon && <>{rightIcon}</>}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
