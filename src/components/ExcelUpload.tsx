import React from 'react';
import { motion } from 'motion/react';
import { Upload, Download, FileText, Info, ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { downloadTemplate } from '../lib/templateGenerator';

interface ExcelUploadProps {
  uploadType: 'inventory' | 'production' | 'sales' | 'bom' | 'forecast';
  setUploadType: (type: 'inventory' | 'production' | 'sales' | 'bom' | 'forecast') => void;
  onUploadClick: () => void;
  isUploading?: boolean;
  uploadSuccess?: boolean;
}

export function ExcelUpload({ uploadType, setUploadType, onUploadClick, isUploading, uploadSuccess }: ExcelUploadProps) {
  const getUploadTitle = () => {
    switch (uploadType) {
      case 'inventory': return 'Actual Inventory';
      case 'production': return 'Production Plan';
      case 'sales': return 'Total Outbound';
      case 'forecast': return 'Total Forecast';
      case 'bom': return 'Bill of Materials';
      default: return 'Data';
    }
  };

  const uploadSteps = [
    { id: 'sales', label: 'Total Outbound', description: 'Multi-channel sales data' },
    { id: 'forecast', label: 'Total Forecast', description: 'Demand forecasting data' },
    { id: 'production', label: 'Production Plan', description: 'Weekly/Monthly production plan' },
    { id: 'inventory', label: 'Actual Inventory', description: 'Update actual stock levels' },
    { id: 'bom', label: 'BOM', description: 'Bill of Materials' }
  ];

  return (
    <motion.div 
      key="upload"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto space-y-6 w-full"
    >
      <div className="bg-white border border-[#d9d9d9] rounded-sm p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-[#32363a] mb-2">System Data Management</h2>
        <p className="text-sm text-[#6a6d70]">
          Select the business process to update data for AI calculation and forecasting.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {uploadSteps.map((item) => (
          <button 
            key={item.id}
            onClick={() => setUploadType(item.id as any)}
            className={cn(
              "flex flex-col p-4 border rounded-sm transition-all text-left relative group",
              uploadType === item.id 
                ? "bg-[#eff4f9] border-[#0070f2] shadow-sm" 
                : "bg-white border-[#d9d9d9] hover:border-[#0070f2]/50"
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-wider",
                uploadType === item.id ? "text-[#0070f2]" : "text-[#6a6d70]"
              )}>
                {item.id.toUpperCase()}
              </span>
              {uploadType === item.id && <ChevronRight size={14} className="text-[#0070f2]" />}
            </div>
            <span className={cn(
              "text-sm font-semibold mb-1",
              uploadType === item.id ? "text-[#0070f2]" : "text-[#32363a]"
            )}>
              {item.label}
            </span>
            <span className="text-[11px] text-[#6a6d70] leading-tight">
              {item.description}
            </span>
            {uploadType === item.id && (
              <div className="absolute bottom-0 left-0 w-full h-1 bg-[#0070f2]" />
            )}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#d9d9d9] bg-[#f7f7f7]">
          <h3 className="font-semibold text-[#32363a]">
            Upload Details: {getUploadTitle()}
          </h3>
        </div>

        <div className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-[#d9d9d9] rounded-sm hover:border-[#0070f2] transition-colors bg-[#fafafa] group cursor-pointer relative" onClick={onUploadClick}>
              {isUploading ? (
                <div className="flex flex-col items-center">
                  <Loader2 className="animate-spin text-[#0070f2] mb-4" size={32} />
                  <p className="text-sm font-semibold text-[#32363a]">Processing file...</p>
                  <p className="text-xs text-[#6a6d70] mt-1">Please wait while we sync with database</p>
                </div>
              ) : uploadSuccess ? (
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-[#e7f0f7] rounded-full flex items-center justify-center mb-4 border border-[#0070f2]">
                    <FileText className="text-[#0070f2]" size={24} />
                  </div>
                  <p className="text-sm font-semibold text-[#107e3e]">Upload Successful!</p>
                  <p className="text-xs text-[#6a6d70] mt-1">Data has been updated in the dashboard</p>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 border border-[#d9d9d9] group-hover:border-[#0070f2] shadow-sm">
                    <Upload className="text-[#0070f2]" size={24} />
                  </div>
                  <p className="text-sm font-semibold text-[#32363a]">Drag & drop file or Click to browse</p>
                  <p className="text-xs text-[#6a6d70] mt-1">Supports .xlsx, .xls, .csv</p>
                </>
              )}
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={onUploadClick}
                disabled={isUploading}
                className={cn(
                  "flex-1 text-white py-2.5 px-6 rounded-sm font-semibold text-sm transition-colors shadow-sm flex items-center justify-center gap-2",
                  isUploading ? "bg-[#d9d9d9] cursor-not-allowed" : "bg-[#0070f2] hover:bg-[#005bbd]"
                )}
              >
                {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {isUploading ? 'Uploading...' : 'Upload Now'}
              </button>
              <button 
                onClick={() => downloadTemplate(uploadType)}
                className="flex-1 bg-white border border-[#0070f2] text-[#0070f2] py-2.5 px-6 rounded-sm font-semibold text-sm hover:bg-[#eff4f9] transition-colors flex items-center justify-center gap-2"
              >
                <Download size={16} />
                Download Template
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#f2f2f2] p-5 rounded-sm">
              <div className="flex items-center gap-2 mb-3 text-[#32363a]">
                <FileText size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">Standard File Structure</span>
              </div>
              <ul className="space-y-2">
                {(uploadType === 'bom' ? [
                  'Parent Material',
                  'Component Material',
                  'Quantity',
                  'Brand Label (Optional)'
                ] : [
                  'Material Name (Required)',
                  'Plant Code',
                  uploadType === 'inventory' ? 'Actual Inventory' : 
                  uploadType === 'production' ? 'Production Plan Quantity' :
                  uploadType === 'sales' ? 'Outbound Quantity' :
                  uploadType === 'forecast' ? 'Forecast Quantity' : 'Quantity',
                  uploadType === 'sales' ? 'Distribution Channel (MT / Ecom)' : null,
                  'Date (YYYY-MM-DD)',
                  'Brand Label (Optional)'
                ]).filter(Boolean).map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#6a6d70]">
                    <div className="w-1 h-1 rounded-full bg-[#0070f2] mt-1.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-start gap-3 p-4 bg-[#e7f0f7] border-l-4 border-[#0070f2] rounded-r-sm">
              <Info size={16} className="text-[#0070f2] shrink-0 mt-0.5" />
              <div className="text-xs text-[#32363a] leading-relaxed">
                <p className="font-bold mb-1">Business Notes:</p>
                {uploadType === 'inventory' && 'Inventory data will be updated in the balance sheet for DOC calculation.'}
                {uploadType === 'production' && 'Production plans help AI reconcile actual supply capacity.'}
                {uploadType === 'sales' && 'Outbound data is the most critical basis for demand forecasting.'}
                {uploadType === 'forecast' && 'Forecast data is used to compare actual performance against targets.'}
                {uploadType === 'bom' && 'BOM is used to calculate purchase requirements from production plans.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
