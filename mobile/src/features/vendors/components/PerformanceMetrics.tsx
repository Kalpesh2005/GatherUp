import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { PerformanceMetrics as PerformanceMetricsType } from '../types/vendor.types';
import { theme } from '../../../theme';

interface PerformanceMetricsProps {
  metrics: PerformanceMetricsType;
}

const screenWidth = Dimensions.get('window').width - 40;

export const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ metrics }) => {
  const chartData = [
    {
      name: 'Completed',
      population: metrics.completionRate,
      color: theme.colors.success,
      legendFontColor: theme.colors.text,
      legendFontSize: 12,
    },
    {
      name: 'Incomplete',
      population: 100 - metrics.completionRate,
      color: theme.colors.errorLight,
      legendFontColor: theme.colors.text,
      legendFontSize: 12,
    },
  ];

  const chartConfig = {
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
  };

  const StatCard = ({ 
    title, 
    value, 
    icon, 
    color = theme.colors.primary 
  }: { 
    title: string; 
    value: number | string; 
    icon: string;
    color?: string;
  }) => (
    <View style={styles.statCard}>
      <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
        <MaterialIcons name={icon as any} size={24} color={color} />
      </View>
      <View style={styles.statTextContainer}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        <Text style={styles.sectionTitle}>Completion Rate</Text>
        <PieChart
          data={chartData}
          width={screenWidth}
          height={180}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
          hasLegend={false}
        />
        <View style={styles.legendContainer}>
          {chartData.map((item, index) => (
            <View key={index} style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: item.color }]} />
              <Text style={styles.legendText}>
                {item.name}: {item.population}%
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatCard 
          title="Tasks Completed" 
          value={metrics.tasksCompleted} 
          icon="check-circle" 
          color={theme.colors.success}
        />
        <StatCard 
          title="Avg. Rating" 
          value={metrics.averageRating.toFixed(1)} 
          icon="star" 
          color={theme.colors.warning}
        />
      </View>

      <View style={styles.statsRow}>
        <StatCard 
          title="On Time Rate" 
          value={`${metrics.onTimeCompletionRate}%`} 
          icon="schedule" 
          color={theme.colors.info}
        />
        <StatCard 
          title="Completion Rate" 
          value={`${metrics.completionRate}%`} 
          icon="done-all" 
          color={theme.colors.primary}
        />
      </View>

      <View style={styles.insightsContainer}>
        <Text style={styles.insightsTitle}>Performance Insights</Text>
        {metrics.averageRating >= 4.5 ? (
          <View style={styles.insightItem}>
            <MaterialIcons name="stars" size={20} color={theme.colors.warning} />
            <Text style={styles.insightText}>
              Excellent performance! Keep up the great work.
            </Text>
          </View>
        ) : metrics.averageRating >= 3.5 ? (
          <View style={styles.insightItem}>
            <MaterialIcons name="thumb-up" size={20} color={theme.colors.success} />
            <Text style={styles.insightText}>
              Good performance. There's room for improvement.
            </Text>
          </View>
        ) : (
          <View style={styles.insightItem}>
            <MaterialIcons name="warning" size={20} color={theme.colors.warning} />
            <Text style={styles.insightText}>
              Performance needs improvement. Consider additional training.
            </Text>
          </View>
        )}

        {metrics.onTimeCompletionRate >= 90 ? (
          <View style={styles.insightItem}>
            <MaterialIcons name="alarm-on" size={20} color={theme.colors.success} />
            <Text style={styles.insightText}>
              Excellent on-time completion rate.
            </Text>
          </View>
        ) : (
          <View style={styles.insightItem}>
            <MaterialIcons name="alarm-off" size={20} color={theme.colors.warning} />
            <Text style={styles.insightText}>
              On-time completion rate could be improved.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  chartContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  sectionTitle: {
    ...theme.typography.h3,
    marginBottom: 8,
    textAlign: 'center',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    marginVertical: 4,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  legendText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 4,
    ...theme.shadows.xs,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    ...theme.typography.h2,
    color: theme.colors.primary,
    marginBottom: 2,
  },
  statTitle: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  insightsContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: 16,
    ...theme.shadows.sm,
  },
  insightsTitle: {
    ...theme.typography.h3,
    marginBottom: 12,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightText: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginLeft: 8,
    flex: 1,
  },
});

export default PerformanceMetrics;
