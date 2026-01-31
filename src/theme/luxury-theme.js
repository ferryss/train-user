// src/theme/luxury-theme.js
// 高端明亮风格主题配置 - 对标四季酒店/丽思卡尔顿/新航头等舱

export const luxuryTheme = {
  // 色彩系统
  colors: {
    // 底色系统 - 明亮纯净
    white: '#FFFFFF',
    cream: '#FDFCF9',        // 米白底色
    warmGray: {
      50: '#FAFAF8',         // 极浅暖灰
      100: '#F5F4F1',
      200: '#EBE9E4',
      300: '#DDDAD2',
      400: '#B8B5AC',
      500: '#9C998F',
      600: '#8C897F',
      700: '#6B6860',
      800: '#4A4742',
      900: '#2C2A26',        // 主文字色
    },
    // 点缀色系统 - 柔和高饱和度
    gold: {
      DEFAULT: '#D4AF37',    // 浅金 - 尊贵感
      light: '#F4E8C1',
      soft: '#FDF8E8',
      dark: '#B8960C',
    },
    coral: {
      DEFAULT: '#E8927C',    // 低饱和珊瑚橙
      light: '#FADCD4',
      soft: '#FDF3F0',
    },
    lake: {
      DEFAULT: '#7BA7B8',    // 高级湖蓝
      light: '#C5D9E0',
      soft: '#EEF5F7',
    },
    jade: {
      DEFAULT: '#7CB8A8',    // 柔和松石绿
      light: '#C5DDD7',
      soft: '#EFF7F5',
    },
    roseGold: {
      DEFAULT: '#C4A77D',    // 淡玫瑰金
      light: '#E8DDD0',
      soft: '#F9F5F0',
    },
    // 功能色
    success: '#7CB8A8',
    warning: '#E8B87D',
    error: '#D97B7B',
    info: '#7BA7B8',
  },
  
  // 字体系统
  fonts: {
    display: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif',
    body: '-apple-system, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
    mono: '"SF Mono", "Monaco", "Inconsolata", "Roboto Mono", monospace',
  },
  
  // 间距系统
  spacing: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    7: '32px',
    8: '48px',
    9: '64px',
    10: '96px',
  },
  
  // 圆角系统
  borderRadius: {
    sm: '6px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    '2xl': '20px',
  },
  
  // 阴影系统
  shadows: {
    sm: '0 2px 8px rgba(0, 0, 0, 0.04)',
    md: '0 4px 12px rgba(0, 0, 0, 0.06)',
    lg: '0 8px 24px rgba(0, 0, 0, 0.08)',
    xl: '0 16px 48px rgba(0, 0, 0, 0.12)',
    gold: '0 4px 16px rgba(212, 175, 55, 0.3)',
    goldLg: '0 8px 24px rgba(212, 175, 55, 0.4)',
    soft: '0 1px 2px rgba(0, 0, 0, 0.02), 0 4px 12px rgba(0, 0, 0, 0.04)',
    elevated: '0 4px 12px rgba(0, 0, 0, 0.05), 0 16px 32px rgba(0, 0, 0, 0.08)',
  },
  
  // 过渡动画
  transitions: {
    default: '0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: '0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
    smooth: '0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    fast: '0.2s ease',
  },
}

// Ant Design Vue 主题配置
export const antdLuxuryTheme = {
  token: {
    // 主色 - 金色系
    colorPrimary: luxuryTheme.colors.gold.DEFAULT,
    colorPrimaryHover: '#DCC060',
    colorPrimaryActive: '#C4A77D',
    colorPrimaryBg: luxuryTheme.colors.gold.soft,
    
    // 背景色
    colorBgContainer: luxuryTheme.colors.white,
    colorBgLayout: luxuryTheme.colors.cream,
    colorBgElevated: luxuryTheme.colors.white,
    colorBgSpotlight: luxuryTheme.colors.warmGray[900],
    
    // 文字色
    colorText: luxuryTheme.colors.warmGray[900],
    colorTextSecondary: luxuryTheme.colors.warmGray[800],
    colorTextTertiary: luxuryTheme.colors.warmGray[600],
    colorTextQuaternary: luxuryTheme.colors.warmGray[400],
    
    // 边框色
    colorBorder: luxuryTheme.colors.warmGray[200],
    colorBorderSecondary: luxuryTheme.colors.warmGray[100],
    
    // 填充色
    colorFill: luxuryTheme.colors.warmGray[100],
    colorFillSecondary: luxuryTheme.colors.warmGray[50],
    colorFillTertiary: luxuryTheme.colors.cream,
    
    // 圆角
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,
    borderRadiusXS: 4,
    
    // 字体
    fontFamily: luxuryTheme.fonts.body,
    fontFamilyCode: luxuryTheme.fonts.mono,
    fontSize: 14,
    fontSizeLG: 16,
    fontSizeSM: 12,
    
    // 尺寸
    controlHeight: 44,
    controlHeightLG: 48,
    controlHeightSM: 36,
    
    // 间距
    padding: 16,
    paddingLG: 24,
    paddingSM: 12,
    paddingXS: 8,
    paddingXXS: 4,
    margin: 16,
    marginLG: 24,
    marginSM: 12,
    marginXS: 8,
    marginXXS: 4,
    
    // 阴影
    boxShadow: luxuryTheme.shadows.sm,
    boxShadowSecondary: luxuryTheme.shadows.md,
    boxShadowTertiary: luxuryTheme.shadows.lg,
  },
  
  components: {
    Button: {
      borderRadius: 8,
      borderRadiusLG: 10,
      controlHeight: 44,
      controlHeightLG: 48,
      paddingInline: 24,
      paddingInlineLG: 32,
      fontWeight: 500,
    },
    Card: {
      borderRadius: 12,
      borderRadiusLG: 16,
      boxShadow: luxuryTheme.shadows.soft,
      paddingLG: 24,
    },
    Input: {
      borderRadius: 8,
      controlHeight: 44,
      controlHeightLG: 48,
      paddingInline: 16,
    },
    Select: {
      borderRadius: 8,
      controlHeight: 44,
    },
    DatePicker: {
      borderRadius: 8,
      controlHeight: 44,
    },
    Table: {
      borderRadius: 12,
      headerBg: luxuryTheme.colors.warmGray[50],
      headerColor: luxuryTheme.colors.warmGray[800],
      rowHoverBg: luxuryTheme.colors.warmGray[50],
    },
    Menu: {
      borderRadius: 8,
      itemBorderRadius: 6,
      itemHeight: 44,
      iconSize: 18,
    },
    Layout: {
      headerBg: luxuryTheme.colors.white,
      siderBg: luxuryTheme.colors.white,
      triggerBg: luxuryTheme.colors.cream,
    },
    Modal: {
      borderRadius: 16,
      titleFontSize: 18,
      headerBg: luxuryTheme.colors.white,
      contentBg: luxuryTheme.colors.white,
      footerBg: luxuryTheme.colors.cream,
    },
    Form: {
      labelColor: luxuryTheme.colors.warmGray[700],
      labelFontSize: 14,
      itemMarginBottom: 20,
    },
    Pagination: {
      borderRadius: 6,
      itemSize: 36,
    },
    Tag: {
      borderRadius: 4,
      fontSize: 12,
    },
    Avatar: {
      borderRadius: 50,
    },
    Badge: {
      borderRadius: 10,
    },
    Tooltip: {
      borderRadius: 6,
    },
  }
}

export default luxuryTheme
