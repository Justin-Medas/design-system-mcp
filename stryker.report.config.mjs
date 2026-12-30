import base from './stryker.config.mjs';

export default {
  ...base,
  thresholds: { ...base.thresholds, break: null },
  disableTypeChecks: false,
};
