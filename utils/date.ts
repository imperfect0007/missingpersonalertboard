export const format = (date: Date, formatString: string): string => {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]
  
  const fullMonths = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const day = date.getDate()
  const month = date.getMonth()
  const year = date.getFullYear()

  switch (formatString) {
    case 'MMM dd, yyyy':
      return `${months[month]} ${day.toString().padStart(2, '0')}, ${year}`
    case 'MMMM dd, yyyy':
      return `${fullMonths[month]} ${day}, ${year}`
    default:
      return date.toLocaleDateString()
  }
}
