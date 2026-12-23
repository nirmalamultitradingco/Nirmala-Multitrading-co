/**
 * @file CrmSetting.js
 * @description Mongoose schema for Export CRM settings and Google Drive integration config.
 */
import mongoose from 'mongoose';

const crmSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('CrmSetting', crmSettingSchema);
