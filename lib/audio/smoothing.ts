export const smoothPitch = (values: number[], windowSize: number) => {
  if (values.length === 0) {
    return null;
  }

  const startIndex = Math.max(0, values.length - windowSize);
  const windowValues = values.slice(startIndex);
  const total = windowValues.reduce((sum, value) => sum + value, 0);
  return total / windowValues.length;
};
