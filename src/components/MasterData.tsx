import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Database, Search, Filter, Layers, Package, Tag, Bell } from 'lucide-react';
import { ProductBOM, SalesData, ProductThreshold } from '../types';
import { cn } from '../lib/utils';

interface MasterDataProps {
  data: SalesData[];
  bomData: ProductBOM[];
  thresholds: ProductThreshold[];
  updateThreshold: (productName: string, threshold: number) => Promise<void>;
}

export function MasterData({ data, bomData, thresholds, updateThreshold }: MasterDataProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingThreshold, setEditingThreshold] = useState<string | null>(null);
  const [tempThreshold, setTempThreshold] = useState<string>('');
  
  // Extract unique materials from sales data
  const uniqueMaterials = Array.from(new Set(data.map(item => item.productName))).map(name => {
    // Find a record that has a real sales channel if possible
    const salesItem = data.find(d => d.productName === name && (d.channel === 'MT' || d.channel === 'Ecom'));
    const anyItem = data.find(d => d.productName === name);
    const item = salesItem || anyItem;
    
    const hasBOM = bomData.some(b => b.productName === name);
    const threshold = thresholds.find(t => t.productName === name)?.threshold || 0;
    
    let channel = item?.channel || 'N/A';
    if (channel === 'Phòng Kế Hoạch') {
      // If it's still planning, try to find ANY record for this product that isn't planning
      const otherItem = data.find(d => d.productName === name && d.channel !== 'Phòng Kế Hoạch' && d.channel !== 'N/A');
      if (otherItem) channel = otherItem.channel;
    }

    return {
      name,
      channel,
      label: item?.label || 'N/A',
      plant: item?.factoryCode || 'N/A',
      hasBOM,
      threshold
    };
  });

  const filteredMaterials = uniqueMaterials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.channel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.plant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (data.length === 0 && bomData.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white p-12 border border-[#d9d9d9] text-center w-full rounded-sm"
      >
        <div className="w-16 h-16 bg-[#f2f2f2] rounded-full flex items-center justify-center mx-auto mb-4">
          <Database className="text-[#6a6d70]" size={24} />
        </div>
        <h3 className="text-lg font-semibold mb-1 text-[#32363a]">No Master Data</h3>
        <p className="text-[#6a6d70] max-w-sm mx-auto text-sm">
          Please upload data to populate the material master and BOM repository.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-10"
    >
      <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#d9d9d9] bg-[#f7f7f7] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database size={16} className="text-[#0070f2]" />
            <h3 className="font-semibold text-sm text-[#32363a]">Material Master Repository</h3>
          </div>
          <span className="text-[11px] font-bold text-[#6a6d70] bg-[#f2f2f2] px-2 py-0.5 rounded-sm">
            {filteredMaterials.length} Materials Found
          </span>
        </div>

        <div className="p-4 border-b border-[#d9d9d9] bg-white">
          <div className="relative max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6a6d70]" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by material name, channel or label..."
              className="w-full bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm pl-9 pr-3 py-2 text-sm focus:border-[#0070f2] focus:bg-white transition-all outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="sap-table">
            <thead>
              <tr>
                <th>Material Description</th>
                <th>Plant Code</th>
                <th>Distribution Channel</th>
                <th>Brand Label</th>
                <th className="text-center">BOM Status</th>
                <th className="text-center">Inventory Threshold</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMaterials.map((m, idx) => (
                <tr key={idx}>
                  <td className="font-medium">
                    <div className="flex items-center gap-2">
                      <Package size={14} className="text-[#6a6d70]" />
                      {m.name}
                    </div>
                  </td>
                  <td className="text-xs font-bold text-[#6a6d70]">{m.plant}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Tag size={12} className="text-[#6a6d70]" />
                      {m.channel}
                    </div>
                  </td>
                  <td>{m.label}</td>
                  <td className="text-center">
                    {m.hasBOM ? (
                      <span className="bg-[#eff9f2] text-[#107e3e] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#107e3e]/20 flex items-center gap-1 w-fit mx-auto">
                        <Layers size={10} /> Defined
                      </span>
                    ) : (
                      <span className="bg-[#f2f2f2] text-[#6a6d70] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#d9d9d9] w-fit mx-auto block">
                        Missing
                      </span>
                    )}
                  </td>
                  <td className="text-center">
                    {editingThreshold === m.name ? (
                      <div className="flex items-center gap-2 justify-center">
                        <input 
                          type="number"
                          value={tempThreshold}
                          onChange={(e) => setTempThreshold(e.target.value)}
                          className="w-20 bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm px-2 py-1 text-xs outline-none focus:border-[#0070f2]"
                          autoFocus
                        />
                        <button 
                          onClick={async () => {
                            await updateThreshold(m.name, Number(tempThreshold));
                            setEditingThreshold(null);
                          }}
                          className="text-[10px] font-bold text-[#107e3e] hover:underline"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div 
                        className="flex items-center gap-2 justify-center cursor-pointer group"
                        onClick={() => {
                          setEditingThreshold(m.name);
                          setTempThreshold(String(m.threshold));
                        }}
                      >
                        <Bell size={12} className={m.threshold > 0 ? "text-[#0070f2]" : "text-[#d9d9d9]"} />
                        <span className={cn("text-xs font-bold", m.threshold > 0 ? "text-[#32363a]" : "text-[#6a6d70]")}>
                          {m.threshold > 0 ? m.threshold.toLocaleString() : 'Not Set'}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="text-right">
                    <button className="text-[11px] font-bold text-[#0070f2] hover:underline">View Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 border border-[#d9d9d9] rounded-sm shadow-sm">
          <h4 className="font-semibold text-[#32363a] mb-4 flex items-center gap-2">
            <Filter size={16} className="text-[#0070f2]" />
            Data Statistics
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-[#f7f7f7] rounded-sm">
              <p className="text-[10px] text-[#6a6d70] uppercase font-bold mb-1">Total Materials</p>
              <p className="text-2xl font-bold text-[#32363a]">{uniqueMaterials.length}</p>
            </div>
            <div className="p-4 bg-[#f7f7f7] rounded-sm">
              <p className="text-[10px] text-[#6a6d70] uppercase font-bold mb-1">BOM Coverage</p>
              <p className="text-2xl font-bold text-[#32363a]">
                {uniqueMaterials.length > 0 ? Math.round((uniqueMaterials.filter(m => m.hasBOM).length / uniqueMaterials.length) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 border border-[#d9d9d9] rounded-sm shadow-sm">
          <h4 className="font-semibold text-[#32363a] mb-4 flex items-center gap-2">
            <Layers size={16} className="text-[#0070f2]" />
            System Health
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6a6d70]">Data Consistency</span>
              <span className="font-bold text-[#107e3e]">High</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6a6d70]">Missing BOMs</span>
              <span className="font-bold text-[#bb0000]">{uniqueMaterials.filter(m => !m.hasBOM).length} Items</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6a6d70]">Last Sync</span>
              <span className="font-bold text-[#32363a]">Real-time</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
