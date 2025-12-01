/**
 * Advanced Analytics & Data Intelligence Module
 * Provides comprehensive statistical analysis, predictive modeling, and data insights
 */

import { BudgetData } from '../types';

// ====== STATISTICAL ANALYSIS ======

/**
 * Calculate mean (average) of a dataset
 */
export const calculateMean = (values: number[]): number => {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
};

/**
 * Calculate median (middle value) of a dataset
 */
export const calculateMedian = (values: number[]): number => {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/**
 * Calculate mode (most frequent value) of a dataset
 */
export const calculateMode = (values: number[]): number[] => {
    if (values.length === 0) return [0];
    const frequency: { [key: number]: number } = {};
    let maxFreq = 0;

    values.forEach(val => {
        frequency[val] = (frequency[val] || 0) + 1;
        maxFreq = Math.max(maxFreq, frequency[val]);
    });

    return Object.keys(frequency)
        .filter(key => frequency[Number(key)] === maxFreq)
        .map(Number);
};

/**
 * Calculate standard deviation
 */
export const calculateStandardDeviation = (values: number[]): number => {
    if (values.length === 0) return 0;
    const mean = calculateMean(values);
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const variance = calculateMean(squaredDiffs);
    return Math.sqrt(variance);
};

/**
 * Calculate variance
 */
export const calculateVariance = (values: number[]): number => {
    if (values.length === 0) return 0;
    const mean = calculateMean(values);
    return calculateMean(values.map(val => Math.pow(val - mean, 2)));
};

/**
 * Calculate correlation coefficient between two datasets
 */
export const calculateCorrelation = (x: number[], y: number[]): number => {
    if (x.length !== y.length || x.length === 0) return 0;

    const n = x.length;
    const meanX = calculateMean(x);
    const meanY = calculateMean(y);

    let numerator = 0;
    let denomX = 0;
    let denomY = 0;

    for (let i = 0; i < n; i++) {
        const devX = x[i] - meanX;
        const devY = y[i] - meanY;
        numerator += devX * devY;
        denomX += devX * devX;
        denomY += devY * devY;
    }

    const denominator = Math.sqrt(denomX * denomY);
    return denominator === 0 ? 0 : numerator / denominator;
};

/**
 * Calculate percentile
 */
export const calculatePercentile = (values: number[], percentile: number): number => {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = (percentile / 100) * (sorted.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index - lower;

    if (lower === upper) return sorted[lower];
    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
};

// ====== TREND ANALYSIS ======

/**
 * Calculate moving average
 */
export const calculateMovingAverage = (values: number[], window: number): number[] => {
    const result: number[] = [];
    for (let i = 0; i < values.length; i++) {
        const start = Math.max(0, i - window + 1);
        const windowValues = values.slice(start, i + 1);
        result.push(calculateMean(windowValues));
    }
    return result;
};

/**
 * Calculate exponential moving average
 */
export const calculateEMA = (values: number[], period: number): number[] => {
    const ema: number[] = [];
    const multiplier = 2 / (period + 1);

    if (values.length === 0) return [];

    // First EMA is simple average
    ema[0] = values[0];

    for (let i = 1; i < values.length; i++) {
        ema[i] = (values[i] - ema[i - 1]) * multiplier + ema[i - 1];
    }

    return ema;
};

/**
 * Linear regression for trend prediction
 */
export const linearRegression = (x: number[], y: number[]): { slope: number; intercept: number; r2: number } => {
    const n = x.length;
    if (n === 0 || n !== y.length) return { slope: 0, intercept: 0, r2: 0 };

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared
    const yMean = sumY / n;
    const ssTotal = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
    const ssResidual = y.reduce((sum, yi, i) => {
        const predicted = slope * x[i] + intercept;
        return sum + Math.pow(yi - predicted, 2);
    }, 0);
    const r2 = 1 - (ssResidual / ssTotal);

    return { slope, intercept, r2 };
};

/**
 * Predict future values using linear regression
 */
export const predictFutureValues = (historicalValues: number[], periodsAhead: number): number[] => {
    const x = historicalValues.map((_, i) => i);
    const { slope, intercept } = linearRegression(x, historicalValues);

    const predictions: number[] = [];
    for (let i = 0; i < periodsAhead; i++) {
        const futureX = historicalValues.length + i;
        predictions.push(slope * futureX + intercept);
    }

    return predictions;
};

// ====== PATTERN DETECTION ======

/**
 * Detect spending anomalies using Z-score
 */
export const detectAnomalies = (values: number[], threshold: number = 2.5): number[] => {
    const mean = calculateMean(values);
    const stdDev = calculateStandardDeviation(values);

    return values.map((val, index) => {
        const zScore = stdDev === 0 ? 0 : Math.abs((val - mean) / stdDev);
        return zScore > threshold ? index : -1;
    }).filter(index => index !== -1);
};

/**
 * Identify seasonal patterns
 */
export const identifySeasonalPattern = (values: number[], seasonLength: number = 12): {
    hasSeasonality: boolean;
    seasonalIndices: number[];
} => {
    if (values.length < seasonLength * 2) {
        return { hasSeasonality: false, seasonalIndices: [] };
    }

    const seasonalIndices: number[] = new Array(seasonLength).fill(0);
    const counts: number[] = new Array(seasonLength).fill(0);

    // Calculate average for each season position
    values.forEach((val, i) => {
        const seasonPos = i % seasonLength;
        seasonalIndices[seasonPos] += val;
        counts[seasonPos]++;
    });

    seasonalIndices.forEach((sum, i) => {
        seasonalIndices[i] = counts[i] > 0 ? sum / counts[i] : 0;
    });

    // Normalize
    const overallMean = calculateMean(seasonalIndices);
    const normalizedIndices = seasonalIndices.map(val => val / overallMean);

    // Check if there's significant seasonality (variance > threshold)
    const variance = calculateVariance(normalizedIndices);
    const hasSeasonality = variance > 0.05;

    return { hasSeasonality, seasonalIndices: normalizedIndices };
};

/**
 * Calculate trend direction (upward, downward, stable)
 */
export const calculateTrendDirection = (values: number[]): 'upward' | 'downward' | 'stable' => {
    if (values.length < 3) return 'stable';

    const x = values.map((_, i) => i);
    const { slope } = linearRegression(x, values);
    const mean = calculateMean(values);
    const threshold = mean * 0.05; // 5% threshold

    if (Math.abs(slope) < threshold) return 'stable';
    return slope > 0 ? 'upward' : 'downward';
};

// ====== CATEGORY ANALYSIS ======

/**
 * Calculate category concentration (Herfindahl-Hirschman Index)
 */
export const calculateCategoryConcentration = (categorySpending: { [category: string]: number }): number => {
    const total = Object.values(categorySpending).reduce((sum, val) => sum + val, 0);
    if (total === 0) return 0;

    const shares = Object.values(categorySpending).map(val => val / total);
    const hhi = shares.reduce((sum, share) => sum + share * share, 0);

    return hhi; // Range: 0 (perfectly distributed) to 1 (all in one category)
};

/**
 * Identify top spending categories
 */
export const getTopCategories = (
    categorySpending: { [category: string]: number },
    topN: number = 5
): { category: string; amount: number; percentage: number }[] => {
    const total = Object.values(categorySpending).reduce((sum, val) => sum + val, 0);

    return Object.entries(categorySpending)
        .map(([category, amount]) => ({
            category,
            amount,
            percentage: total > 0 ? (amount / total) * 100 : 0
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, topN);
};

/**
 * Calculate Pareto analysis (80/20 rule)
 */
export const paretoAnalysis = (categorySpending: { [category: string]: number }): {
    top20Categories: string[];
    percentageOfTotal: number;
} => {
    const total = Object.values(categorySpending).reduce((sum, val) => sum + val, 0);
    if (total === 0) return { top20Categories: [], percentageOfTotal: 0 };

    const sorted = Object.entries(categorySpending)
        .sort(([, a], [, b]) => b - a);

    const top20Count = Math.max(1, Math.ceil(sorted.length * 0.2));
    const top20Categories = sorted.slice(0, top20Count).map(([cat]) => cat);
    const top20Total = sorted.slice(0, top20Count).reduce((sum, [, amount]) => sum + amount, 0);

    return {
        top20Categories,
        percentageOfTotal: (top20Total / total) * 100
    };
};

// ====== BUDGET HEALTH METRICS ======

/**
 * Calculate budget health score (0-100)
 */
export const calculateBudgetHealthScore = (data: BudgetData): number => {
    let score = 100;

    // Factor 1: Spending within budget (40 points)
    const expenses = data.expenses || [];
    const overBudgetCount = expenses.filter(e => e.spent > e.budgeted).length;
    const budgetCompliance = expenses.length > 0 ?
        (1 - (overBudgetCount / expenses.length)) * 40 : 40;

    // Factor 2: Savings rate (30 points)
    const income = data.income?.reduce((sum, i) => sum + (i.actual || i.planned), 0) || 0;
    const totalSpent = expenses.reduce((sum, e) => sum + e.spent, 0) || 0;
    const savingsRate = income > 0 ? ((income - totalSpent) / income) * 30 : 0;

    // Factor 3: Bill payment status (20 points)
    const bills = data.bills || [];
    const paidBills = bills.filter(b => b.paid).length;
    const billScore = bills.length > 0 ? (paidBills / bills.length) * 20 : 20;

    // Factor 4: Debt management (10 points)
    const debts = data.debts || [];
    const paidDebts = debts.filter(d => d.paid).length;
    const debtScore = debts.length > 0 ? (paidDebts / debts.length) * 10 : 10;

    score = Math.round(budgetCompliance + savingsRate + billScore + debtScore);
    return Math.max(0, Math.min(100, score));
};

/**
 * Calculate savings ratio
 */
export const calculateSavingsRatio = (data: BudgetData): number => {
    const income = data.income?.reduce((sum, i) => sum + (i.actual || i.planned), 0) || 0;
    const expenses = data.expenses?.reduce((sum, e) => sum + e.spent, 0) || 0;
    const bills = data.bills?.reduce((sum, b) => sum + (b.paid ? b.amount : 0), 0) || 0;

    const totalSpent = expenses + bills;
    return income > 0 ? ((income - totalSpent) / income) * 100 : 0;
};

/**
 * Calculate emergency fund runway (months)
 */
export const calculateEmergencyFundRunway = (
    currentSavings: number,
    monthlyExpenses: number
): number => {
    return monthlyExpenses > 0 ? currentSavings / monthlyExpenses : 0;
};

/**
 * Calculate debt-to-income ratio
 */
export const calculateDebtToIncomeRatio = (data: BudgetData): number => {
    const income = data.income?.reduce((sum, i) => sum + (i.actual || i.planned), 0) || 0;
    const debts = data.debts?.reduce((sum, d) => sum + d.payment, 0) || 0;

    return income > 0 ? (debts / income) * 100 : 0;
};

// ====== COMPARATIVE ANALYSIS ======

/**
 * Compare current period with historical average
 */
export const compareWithHistorical = (currentValue: number, historicalValues: number[]): {
    percentageDifference: number;
    isAboveAverage: boolean;
    zScore: number;
} => {
    const mean = calculateMean(historicalValues);
    const stdDev = calculateStandardDeviation(historicalValues);

    const percentageDifference = mean > 0 ? ((currentValue - mean) / mean) * 100 : 0;
    const isAboveAverage = currentValue > mean;
    const zScore = stdDev > 0 ? (currentValue - mean) / stdDev : 0;

    return { percentageDifference, isAboveAverage, zScore };
};

/**
 * Month-over-month growth rate
 */
export const calculateGrowthRate = (current: number, previous: number): number => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
};

/**
 * Year-over-year comparison
 */
export const yearOverYearComparison = (currentYear: number[], previousYear: number[]): {
    totalGrowth: number;
    averageGrowth: number;
    monthlyGrowth: number[];
} => {
    const currentTotal = currentYear.reduce((sum, val) => sum + val, 0);
    const previousTotal = previousYear.reduce((sum, val) => sum + val, 0);

    const totalGrowth = previousTotal > 0 ? ((currentTotal - previousTotal) / previousTotal) * 100 : 0;

    const monthlyGrowth = currentYear.map((current, i) => {
        const previous = previousYear[i] || 0;
        return previous > 0 ? ((current - previous) / previous) * 100 : 0;
    });

    const averageGrowth = calculateMean(monthlyGrowth);

    return { totalGrowth, averageGrowth, monthlyGrowth };
};

// ====== FORECASTING ======

/**
 * Forecast using weighted moving average
 */
export const weightedMovingAverageForecast = (
    values: number[],
    weights: number[],
    periodsAhead: number = 1
): number[] => {
    if (values.length === 0 || weights.length === 0) return [];

    const windowSize = Math.min(values.length, weights.length);
    const normalizedWeights = weights.slice(0, windowSize);
    const weightSum = normalizedWeights.reduce((sum, w) => sum + w, 0);

    const forecasts: number[] = [];
    let currentValues = [...values];

    for (let i = 0; i < periodsAhead; i++) {
        const recentValues = currentValues.slice(-windowSize);
        const forecast = recentValues.reduce((sum, val, idx) => {
            return sum + val * (normalizedWeights[idx] / weightSum);
        }, 0);

        forecasts.push(forecast);
        currentValues.push(forecast);
    }

    return forecasts;
};

/**
 * Calculate confidence interval for forecasts
 */
export const calculateConfidenceInterval = (
    values: number[],
    confidence: number = 0.95
): { lower: number; upper: number } => {
    const mean = calculateMean(values);
    const stdDev = calculateStandardDeviation(values);
    const n = values.length;

    // Using t-distribution approximation
    const tValue = 1.96; // For 95% confidence, approximate for large n
    const marginOfError = tValue * (stdDev / Math.sqrt(n));

    return {
        lower: mean - marginOfError,
        upper: mean + marginOfError
    };
};

// ====== DATA QUALITY METRICS ======

/**
 * Calculate data completeness score
 */
export const calculateDataCompleteness = (data: BudgetData): number => {
    let totalFields = 0;
    let completedFields = 0;

    // Check income
    totalFields += 1;
    if (data.income && data.income.length > 0) completedFields += 1;

    // Check expenses
    totalFields += 1;
    if (data.expenses && data.expenses.length > 0) completedFields += 1;

    // Check bills
    totalFields += 1;
    if (data.bills && data.bills.length > 0) completedFields += 1;

    // Check savings
    totalFields += 1;
    if (data.savings && data.savings.length > 0) completedFields += 1;

    return (completedFields / totalFields) * 100;
};

// ====== CLUSTERING & SEGMENTATION ======

/**
 * Simple K-means clustering for expense categorization
 */
export const clusterExpenses = (expenses: number[], k: number = 3): number[][] => {
    if (expenses.length < k) return [expenses];

    // Initialize centroids
    const sorted = [...expenses].sort((a, b) => a - b);
    const step = Math.floor(sorted.length / k);
    let centroids = Array.from({ length: k }, (_, i) => sorted[Math.min(i * step, sorted.length - 1)]);

    let clusters: number[][] = [];
    let iterations = 0;
    const maxIterations = 100;

    while (iterations < maxIterations) {
        // Assign points to nearest centroid
        clusters = Array.from({ length: k }, () => []);

        expenses.forEach(expense => {
            let minDist = Infinity;
            let clusterIndex = 0;

            centroids.forEach((centroid, i) => {
                const dist = Math.abs(expense - centroid);
                if (dist < minDist) {
                    minDist = dist;
                    clusterIndex = i;
                }
            });

            clusters[clusterIndex].push(expense);
        });

        // Update centroids
        const newCentroids = clusters.map(cluster =>
            cluster.length > 0 ? calculateMean(cluster) : centroids[clusters.indexOf(cluster)]
        );

        // Check convergence
        const converged = centroids.every((centroid, i) =>
            Math.abs(centroid - newCentroids[i]) < 0.01
        );

        centroids = newCentroids;
        iterations++;

        if (converged) break;
    }

    return clusters;
};

// ====== EXPORT HELPER ======

/**
 * Generate comprehensive analytics report
 */
export const generateAnalyticsReport = (history: BudgetData[]) => {
    if (history.length === 0) return null;

    const currentPeriod = history[history.length - 1];

    // Extract expense values
    const expenseValues = history.map(h =>
        h.expenses?.reduce((sum, e) => sum + e.spent, 0) || 0
    );

    const incomeValues = history.map(h =>
        h.income?.reduce((sum, i) => sum + (i.actual || i.planned), 0) || 0
    );

    return {
        statistical: {
            expenseMean: calculateMean(expenseValues),
            expenseMedian: calculateMedian(expenseValues),
            expenseStdDev: calculateStandardDeviation(expenseValues),
            incomeMean: calculateMean(incomeValues),
            savingsRate: calculateSavingsRatio(currentPeriod)
        },
        trends: {
            expenseTrend: calculateTrendDirection(expenseValues),
            predictions: predictFutureValues(expenseValues, 3),
            movingAverage: calculateMovingAverage(expenseValues, 3)
        },
        health: {
            budgetHealthScore: calculateBudgetHealthScore(currentPeriod),
            dataCompleteness: calculateDataCompleteness(currentPeriod)
        },
        anomalies: detectAnomalies(expenseValues)
    };
};

export default {
    calculateMean,
    calculateMedian,
    calculateMode,
    calculateStandardDeviation,
    calculateVariance,
    calculateCorrelation,
    calculatePercentile,
    calculateMovingAverage,
    calculateEMA,
    linearRegression,
    predictFutureValues,
    detectAnomalies,
    identifySeasonalPattern,
    calculateTrendDirection,
    calculateCategoryConcentration,
    getTopCategories,
    paretoAnalysis,
    calculateBudgetHealthScore,
    calculateSavingsRatio,
    calculateEmergencyFundRunway,
    calculateDebtToIncomeRatio,
    compareWithHistorical,
    calculateGrowthRate,
    yearOverYearComparison,
    weightedMovingAverageForecast,
    calculateConfidenceInterval,
    calculateDataCompleteness,
    clusterExpenses,
    generateAnalyticsReport
};
