import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Calendar, ChevronRight, FileText, Grid, Check, X, Upload, AlertTriangle, ChevronLeft } from 'lucide-react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { format, subDays, subWeeks, subMonths, subYears } from 'date-fns';
import { MainStackParamList } from '../../navigation';
import { useStore } from '../../store';
import { Expense, Category } from '../../types';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { useTheme } from '../../contexts/ThemeContext';

type Props = NativeStackScreenProps<MainStackParamList, 'ExportReport'>;

const PERIOD_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'quarter', label: 'This Quarter' },
  { value: 'year', label: 'This Year' },
];

const FORMAT_OPTIONS = [
  { value: 'pdf', label: 'PDF Report', description: 'Professional formatted report with charts' },
  { value: 'csv', label: 'CSV Spreadsheet', description: 'Raw data for analysis' },
];

const INCLUDE_OPTIONS = [
  { value: 'summary', label: 'Summary Statistics', description: 'Total amounts, averages, counts' },
  { value: 'breakdown', label: 'Category Breakdown', description: 'Spending by category' },
  { value: 'list', label: 'Detailed List', description: 'All individual transactions' },
];

export default function ExportReportModal({ navigation }: Props) {
  const { expenses, categories, settings, trackEvent } = useStore();
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [selectedFormat, setSelectedFormat] = useState<'pdf' | 'csv'>('pdf');
  const [includeOptions, setIncludeOptions] = useState({
    summary: true,
    breakdown: true,
    list: true,
  });
  const [showPeriodModal, setShowPeriodModal] = useState(false);

  // Filter expenses based on selected period
  const filteredExpenses = useMemo(() => {
    if (selectedPeriod === 'all') return expenses;
    
    const now = new Date();
    let startDate: Date;
    
    switch (selectedPeriod) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = subWeeks(now, 1);
        break;
      case 'month':
        startDate = subMonths(now, 1);
        break;
      case 'quarter':
        startDate = subMonths(now, 3);
        break;
      case 'year':
        startDate = subYears(now, 1);
        break;
      default:
        return expenses;
    }
    
    return expenses.filter(expense => new Date(expense.date) >= startDate);
  }, [expenses, selectedPeriod]);

  const hasData = filteredExpenses.length > 0;

  const toggleIncludeOption = (option: keyof typeof includeOptions) => {
    setIncludeOptions(prev => ({
      ...prev,
      [option]: !prev[option],
    }));
  };

  const generateCSV = () => {
    if (!hasData) return '';
    
    const headers = ['Date', 'Title', 'Amount', 'Currency', 'Category', 'Payment Method', 'Notes', 'Tags'];
    const rows = filteredExpenses.map(expense => {
      const category = categories.find(c => c.id === expense.categoryId);
      return [
        format(new Date(expense.date), 'yyyy-MM-dd'),
        expense.title,
        expense.amount.toString(),
        'NGN',
        category?.name || 'Unknown',
        expense.paymentMethod || '',
        expense.notes || '',
        expense.tags?.join(', ') || '',
      ];
    });
    
    return [headers, ...rows].map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');
  };

  const generatePDF = async () => {
    const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const categoryBreakdown = categories.map(category => {
      const categoryExpenses = filteredExpenses.filter(e => e.categoryId === category.id);
      const amount = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      return { ...category, amount, count: categoryExpenses.length };
    }).filter(c => c.count > 0);

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Expense Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #3498db; padding-bottom: 20px; }
            .header h1 { color: #2c3e50; margin: 0; }
            .header p { color: #7f8c8d; margin: 5px 0; }
            .section { margin-bottom: 30px; }
            .section h2 { color: #2c3e50; border-bottom: 1px solid #ecf0f1; padding-bottom: 10px; }
            .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 20px; }
            .summary-card { background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center; }
            .summary-card h3 { margin: 0 0 10px 0; color: #7f8c8d; font-size: 14px; }
            .summary-card p { margin: 0; font-size: 24px; font-weight: bold; color: #2c3e50; }
            .breakdown-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            .breakdown-table th, .breakdown-table td { padding: 12px; text-align: left; border-bottom: 1px solid #ecf0f1; }
            .breakdown-table th { background: #f8f9fa; font-weight: bold; color: #2c3e50; }
            .expenses-table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
            .expenses-table th, .expenses-table td { padding: 8px; text-align: left; border-bottom: 1px solid #ecf0f1; }
            .expenses-table th { background: #f8f9fa; font-weight: bold; color: #2c3e50; }
            .amount { text-align: right; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ecf0f1; text-align: center; color: #7f8c8d; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Expense Report</h1>
            <p>Generated on ${format(new Date(), 'MMMM dd, yyyy')}</p>
            <p>Period: ${PERIOD_OPTIONS.find(p => p.value === selectedPeriod)?.label}</p>
          </div>

          ${includeOptions.summary ? `
          <div class="section">
            <h2>Summary</h2>
            <div class="summary-grid">
              <div class="summary-card">
                <h3>Total Amount</h3>
                <p>₦ ${totalAmount.toLocaleString()}</p>
              </div>
              <div class="summary-card">
                <h3>Transactions</h3>
                <p>${filteredExpenses.length}</p>
              </div>
              <div class="summary-card">
                <h3>Categories</h3>
                <p>${categoryBreakdown.length}</p>
              </div>
              <div class="summary-card">
                <h3>Average</h3>
                <p>₦ ${filteredExpenses.length > 0 ? (totalAmount / filteredExpenses.length).toFixed(2) : '0'}</p>
              </div>
            </div>
          </div>
          ` : ''}

          ${includeOptions.breakdown ? `
          <div class="section">
            <h2>Category Breakdown</h2>
            <table class="breakdown-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Count</th>
                  <th>Average</th>
                </tr>
              </thead>
              <tbody>
                ${categoryBreakdown.map(cat => `
                  <tr>
                    <td>${cat.name}</td>
                    <td class="amount">₦ ${cat.amount.toLocaleString()}</td>
                    <td>${cat.count}</td>
                    <td class="amount">₦ ${(cat.amount / cat.count).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ` : ''}

          ${includeOptions.list ? `
          <div class="section">
            <h2>Detailed Transactions</h2>
            <table class="expenses-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Amount</th>
                  <th>Category</th>
                  <th>Payment Method</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                ${filteredExpenses.map(expense => {
                  const category = categories.find(c => c.id === expense.categoryId);
                  return `
                    <tr>
                      <td>${format(new Date(expense.date), 'MMM dd, yyyy')}</td>
                      <td>${expense.title}</td>
                      <td class="amount">₦ ${expense.amount.toLocaleString()}</td>
                      <td>${category?.name || 'Unknown'}</td>
                      <td>${expense.paymentMethod || ''}</td>
                      <td>${expense.notes || ''}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ` : ''}

          <div class="footer">
            <p>Report generated by Traka</p>
          </div>
        </body>
      </html>
    `;

    return html;
  };

  const handleExport = async () => {
    if (!hasData) {
      Alert.alert('No Data', 'No expenses found for the selected period.');
      return;
    }

    setIsExporting(true);
    
    try {
      let fileName: string;
      let uri: string;

      if (selectedFormat === 'pdf') {
        const html = await generatePDF();
        const { uri: pdfUri } = await Print.printToFileAsync({
          html,
          base64: false,
        });
        fileName = `expense-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
        uri = pdfUri;
      } else {
        const csvContent = generateCSV();
        // For CSV, we'll create a simple text file (in a real app, you might want to use a proper CSV library)
        fileName = `expense-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
        uri = `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`;
      }

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: selectedFormat === 'pdf' ? 'application/pdf' : 'text/csv',
          dialogTitle: 'Export Expense Report',
        });
      }

      trackEvent('report_exported', {
        format: selectedFormat,
        period: selectedPeriod,
        itemCount: filteredExpenses.length,
        includeOptions,
      });

      Alert.alert(
        'Export Successful',
        `Your expense report has been exported as ${selectedFormat.toUpperCase()}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Export Failed', 'There was an error exporting your data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        <View style={[styles.headerContainer, { backgroundColor: theme.colors.background, borderBottomColor: theme.colors.borderLight }]}>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
            onPress={handleCancel}
            accessibilityRole="button"
            accessibilityLabel="Cancel"
          >
            <ChevronLeft size={24} color={theme.colors.text} />
        </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Export Report</Text>
          </View>
        <TouchableOpacity 
            style={[
              styles.exportButton, 
              { backgroundColor: theme.colors.primary },
              (!hasData || isExporting) && [styles.exportButtonDisabled, { backgroundColor: theme.colors.borderLight }]
            ]}
          onPress={handleExport}
          disabled={!hasData || isExporting}
            accessibilityRole="button"
            accessibilityLabel="Export report"
        >
            <Upload size={20} color={theme.colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Summary Section */}
        <View style={globalStyles.sectionContainer}>
          <Text style={globalStyles.sectionTitleNew}>Export Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={globalStyles.cardPrimary}>
              <Text style={globalStyles.textSmall}>Total Amount</Text>
              <Text style={globalStyles.textLarge}>
                ₦ {totalAmount.toLocaleString()}
              </Text>
            </View>
            <View style={globalStyles.cardPrimary}>
              <Text style={globalStyles.textSmall}>Transactions</Text>
              <Text style={globalStyles.textLarge}>{filteredExpenses.length}</Text>
            </View>
            <View style={globalStyles.cardPrimary}>
              <Text style={globalStyles.textSmall}>Period</Text>
              <Text style={globalStyles.textLarge}>
                {PERIOD_OPTIONS.find(p => p.value === selectedPeriod)?.label}
              </Text>
            </View>
            <View style={globalStyles.cardPrimary}>
              <Text style={globalStyles.textSmall}>Format</Text>
              <Text style={globalStyles.textLarge}>{selectedFormat.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Period Selection */}
        <View style={globalStyles.sectionContainer}>
          <Text style={globalStyles.sectionTitleNew}>Time Period</Text>
          <TouchableOpacity 
            style={globalStyles.listItemExpense}
            onPress={() => setShowPeriodModal(true)}
            accessibilityRole="button"
            accessibilityLabel="Select time period"
          >
            <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.primary + '20' }]}>
              <Calendar size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Period</Text>
              <Text style={globalStyles.listItemSubtitle}>
                {PERIOD_OPTIONS.find(p => p.value === selectedPeriod)?.label}
              </Text>
            </View>
            <ChevronRight size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Format Selection */}
        <View style={globalStyles.sectionContainer}>
          <Text style={globalStyles.sectionTitleNew}>Export Format</Text>
          {FORMAT_OPTIONS.map((format) => (
            <TouchableOpacity
              key={format.value}
              style={[
                globalStyles.listItemExpense,
                selectedFormat === format.value && { backgroundColor: theme.colors.primary + '10' }
              ]}
              onPress={() => setSelectedFormat(format.value as 'pdf' | 'csv')}
              disabled={isExporting}
              accessibilityRole="button"
              accessibilityLabel={`Select ${format.label}`}
            >
                <View style={[
                globalStyles.iconContainerLarge, 
                { backgroundColor: (selectedFormat === format.value ? theme.colors.primary : theme.colors.textSecondary) + '20' }
              ]}>
                {format.value === 'pdf' ? (
                  <FileText size={20} color={selectedFormat === format.value ? theme.colors.primary : theme.colors.textSecondary} />
                ) : (
                  <Grid size={20} color={selectedFormat === format.value ? theme.colors.primary : theme.colors.textSecondary} />
                )}
              </View>
              <View style={globalStyles.listItemContent}>
                <Text style={[
                  globalStyles.listItemTitle,
                  selectedFormat === format.value && { color: theme.colors.primary }
                ]}>
                  {format.label}
                </Text>
                <Text style={globalStyles.listItemSubtitle}>{format.description}</Text>
              </View>
              {selectedFormat === format.value && (
                <Check size={20} color={theme.colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Include Options */}
        <View style={globalStyles.sectionContainer}>
          <Text style={globalStyles.sectionTitleNew}>Include in Report</Text>
          {INCLUDE_OPTIONS.map((option) => (
            <View key={option.value} style={globalStyles.listItemExpense}>
              <View style={globalStyles.listItemContent}>
                <Text style={globalStyles.listItemTitle}>{option.label}</Text>
                <Text style={globalStyles.listItemSubtitle}>{option.description}</Text>
              </View>
              <Switch
                value={includeOptions[option.value as keyof typeof includeOptions]}
                onValueChange={() => toggleIncludeOption(option.value as keyof typeof includeOptions)}
                trackColor={{ false: theme.colors.borderLight, true: theme.colors.primary }}
                thumbColor={includeOptions[option.value as keyof typeof includeOptions] ? theme.colors.white : theme.colors.textTertiary}
              />
            </View>
          ))}
        </View>

        {/* No Data Warning */}
        {!hasData && (
          <View style={globalStyles.emptyState}>
            <AlertTriangle size={48} color={theme.colors.warning} style={globalStyles.emptyStateIcon} />
            <Text style={globalStyles.emptyStateTitle}>No Data Available</Text>
            <Text style={globalStyles.emptyStateDescription}>
              No expenses found for the selected period. Try selecting a different time period.
            </Text>
          </View>
        )}

        {/* Exporting Indicator */}
        {isExporting && (
          <View style={[globalStyles.emptyState, { backgroundColor: theme.colors.primary }]}>
            <Upload size={32} color={theme.colors.white} style={globalStyles.emptyStateIcon} />
            <Text style={[globalStyles.emptyStateTitle, { color: theme.colors.white }]}>Exporting your report...</Text>
            <Text style={[globalStyles.emptyStateDescription, { color: theme.colors.white, opacity: 0.8 }]}>
              This may take a few moments
            </Text>
          </View>
        )}
      </ScrollView>
      </View>

      {/* Period Selection Modal */}
      <Modal
        visible={showPeriodModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPeriodModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.colors.borderLight }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Select Period</Text>
              <TouchableOpacity onPress={() => setShowPeriodModal(false)}>
                  <X size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalOptions}>
              {PERIOD_OPTIONS.map((period) => (
                <TouchableOpacity
                  key={period.value}
                  style={styles.modalOption}
                  onPress={() => {
                    setSelectedPeriod(period.value);
                    setShowPeriodModal(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, { color: theme.colors.text }]}>{period.label}</Text>
                  {selectedPeriod === period.value && (
                      <Check size={20} color={theme.colors.success} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    ...shadows.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    ...shadows.sm,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: typography.bold,
  },
  exportButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  exportButtonDisabled: {
  },
  content: {
    flex: 1,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '70%',
    paddingBottom: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: typography.bold,
  },
  modalOptions: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xs,
  },
  modalOptionText: {
    fontSize: 16,
    fontFamily: typography.regular,
  },
});
