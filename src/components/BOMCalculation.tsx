import React from 'react';
import { motion } from 'motion/react';
import { Calculator, Layers, AlertCircle, Package, Settings, Info } from 'lucide-react';
import { ProductBOM } from '../types';

interface BOMCalculationProps {
  bomData: ProductBOM[];
  selectedBomProduct: string;
  setSelectedBomProduct: (product: string) => void;
  bomQuantity: number;
  setBomQuantity: (quantity: number) => void;
}

export function BOMCalculation({ 
  bomData, 
  selectedBomProduct, 
  setSelectedBomProduct, 
  bomQuantity, 
  setBomQuantity 
}: BOMCalculationProps) {
  if (bomData.length === 0) {
    return (
      <motion.div 
        key="bom-empty"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white p-20 border border-[#d9d9d9] text-center w-full rounded-sm"
      >
        <div className="w-20 h-20 bg-[#f2f2f2] rounded-full flex items-center justify-center mx-auto mb-6">
          <Layers className="text-[#6a6d70]" size={32} />
        </div>
        <h3 className="text-xl font-semibold mb-2 text-[#32363a]">No BOM Data</h3>
        <p className="text-[#6a6d70] max-w-md mx-auto text-sm">
          Please upload the Bill of Materials (BOM) file for the system to calculate production material requirements.
        </p>
      </motion.div>
    );
  }

  const selectedBOM = bomData.find(b => b.productName === selectedBomProduct);

  return (
    <motion.div 
      key="bom"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 w-full"
    >
      <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm">
        <div className="px-6 py-4 border-b border-[#d9d9d9] bg-[#f7f7f7] flex items-center justify-between">
          <h3 className="font-semibold text-[#32363a]">Material Requirements Planning (BOM)</h3>
          <Settings size={16} className="text-[#6a6d70]" />
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#6a6d70] uppercase tracking-wider">Select Finished Product</label>
              <select 
                value={selectedBomProduct}
                onChange={(e) => setSelectedBomProduct(e.target.value)}
                className="w-full bg-white border border-[#d9d9d9] rounded-sm px-4 py-2 text-sm text-[#32363a] focus:border-[#0070f2] outline-none transition-colors"
              >
                {bomData.map(bom => <option key={bom.productName} value={bom.productName}>{bom.productName}</option>)}
              </select>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#6a6d70] uppercase tracking-wider">Target Production Quantity</label>
              <div className="relative">
                <input 
                  type="number"
                  min="1"
                  value={bomQuantity}
                  onChange={(e) => setBomQuantity(Number(e.target.value))}
                  className="w-full bg-white border border-[#d9d9d9] rounded-sm px-4 py-2 text-sm font-bold text-[#0070f2] focus:border-[#0070f2] outline-none transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#6a6d70] uppercase">Pcs</span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#d9d9d9]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers size={16} className="text-[#0070f2]" />
              <h4 className="font-semibold text-[#32363a] text-sm">Detailed Material Requirements Table</h4>
            </div>
            <span className="text-[11px] font-bold text-[#6a6d70] bg-[#f2f2f2] px-2 py-0.5 rounded-sm">
              {selectedBOM?.items.length || 0} Items
            </span>
          </div>
          
          <div className="overflow-x-auto border border-[#d9d9d9] rounded-sm">
            <table className="sap-table">
              <thead>
                <tr>
                  <th>Component Material</th>
                  <th className="text-right">Quantity per Unit</th>
                  <th className="text-right">Unit</th>
                  <th className="text-right">Total Estimated Requirement</th>
                </tr>
              </thead>
              <tbody>
                {selectedBOM?.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="font-medium">{item.materialName}</td>
                    <td className="text-right text-[#6a6d70]">{item.quantityPerUnit}</td>
                    <td className="text-right text-[#6a6d70]">{item.unit}</td>
                    <td className="text-right font-bold text-[#0070f2]">
                      {(item.quantityPerUnit * bomQuantity).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bg-[#fff8e6] p-5 border border-[#ffcc00] rounded-sm flex items-start gap-4">
        <AlertCircle className="text-[#e6600d] shrink-0 mt-0.5" size={18} />
        <div className="text-xs text-[#32363a] leading-relaxed">
          <p className="font-bold text-[#e6600d] mb-1">Material Planning Recommendation:</p>
          <p>
            Calculations are based on standard BOM. The system recommends checking actual inventory of the above materials before confirming the production order for <strong>{bomQuantity.toLocaleString()} {selectedBomProduct}</strong>.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
