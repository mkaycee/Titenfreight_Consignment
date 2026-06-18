
const { createLogger, transports, format } = require('winston');

const logger = createLogger({
  level: 'warn', // Only show warnings and errors
  transports: [new transports.Console()],
  format: format.combine(
    format.timestamp(),
    format.json()
  )
});

module.exports = logger