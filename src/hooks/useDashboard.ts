import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { format, subDays, parseISO } from 'date-fns';
import * as XLSX from 'xlsx';
import { 
  Channel, DataType, SalesData, ProductBOM, User, UserRole, BOMItem, ProductThreshold, InventoryAlert 
} from '../types';
import { MOCK_DATA, INITIAL_BOM } from '../constants';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy,
  doc,
  setDoc,
  writeBatch,
  getDocs,
  getDocsFromServer,
  deleteDoc
} from 'firebase/firestore';

export function useDashboard(user: User | null) {
  const [data, setData] = useState<SalesData[]>([]);
  const [bomData, setBomData] = useState<ProductBOM[]>([]);
  const [thresholds, setThresholds] = useState<ProductThreshold[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterChannel, setFilterChannel] = useState<string>('all');
  const [filterLabel, setFilterLabel] = useState<string>('all');
  const [filterPlant, setFilterPlant] = useState<string>('all');
  const [filterPlantSearch, setFilterPlantSearch] = useState<string>('');
  const [filterSearch, setFilterSearch] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [avgDays, setAvgDays] = useState<number>(3);
  const [bomQuantity, setBomQuantity] = useState<number>(100);
  const [selectedBomProduct, setSelectedBomProduct] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Sync with Firestore
  useEffect(() => {
    if (!user || !auth.currentUser) return;

    setIsLoading(true);
    
    // Listen to sales records
    const salesQuery = query(collection(db, 'sales_records'), orderBy('date', 'desc'));
    const unsubscribeSales = onSnapshot(salesQuery, (snapshot) => {
      const records = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as SalesData[];
      
      // If no data in Firestore yet, start with empty
      setData(records);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'sales_records');
    });

    // Listen to BOM records
    const unsubscribeBOM = onSnapshot(collection(db, 'bom_records'), (snapshot) => {
      const boms = snapshot.docs.map(doc => doc.data()) as ProductBOM[];
      setBomData(boms);
      if (boms.length > 0 && !selectedBomProduct) {
        setSelectedBomProduct(boms[0].productName);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bom_records');
    });

    // Listen to Threshold records
    const unsubscribeThresholds = onSnapshot(collection(db, 'threshold_records'), (snapshot) => {
      const records = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as ProductThreshold[];
      setThresholds(records);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'threshold_records');
    });

    return () => {
      unsubscribeSales();
      unsubscribeBOM();
      unsubscribeThresholds();
    };
  }, [user]);

  const filteredData = useMemo(() => {
    return data.filter(d => {
      const matchChannel = filterChannel === 'all' || 
                           d.channel === filterChannel || 
                           d.type === DataType.INVENTORY || 
                           d.type === DataType.PRODUCTION_PLAN;
      const matchLabel = filterLabel === 'all' || d.label === filterLabel;
      const matchPlant = filterPlant === 'all' || d.factoryCode === filterPlant;
      const matchPlantSearch = !filterPlantSearch || d.factoryCode.toLowerCase().includes(filterPlantSearch.toLowerCase());
      const matchSearch = !filterSearch || d.productName.toLowerCase().includes(filterSearch.toLowerCase());
      const matchDate = (!startDate || d.date >= startDate) && (!endDate || d.date <= endDate);
      return matchChannel && matchLabel && matchPlant && matchPlantSearch && matchSearch && matchDate;
    });
  }, [data, filterChannel, filterLabel, filterPlant, filterPlantSearch, filterSearch, startDate, endDate]);

  const channels = useMemo(() => {
    const allChannels = Array.from(new Set(data.map(d => d.channel))).filter(c => c !== Channel.PLANNING && c !== 'N/A' && c !== 'Phòng Kế Hoạch');
    return ['all', ...allChannels];
  }, [data]);
  const labels = useMemo(() => ['all', ...Array.from(new Set(data.filter(d => d.label).map(d => d.label as string)))], [data]);
  const plants = useMemo(() => ['all', ...Array.from(new Set(data.filter(d => d.factoryCode).map(d => d.factoryCode)))], [data]);

  const stats = useMemo(() => {
    const totalSales = filteredData.filter(d => d.type === DataType.SALES).reduce((acc, curr) => acc + curr.quantity, 0);
    const totalForecast = filteredData.filter(d => d.type === DataType.FORECAST).reduce((acc, curr) => acc + curr.quantity, 0);
    const totalProduction = filteredData.filter(d => d.type === DataType.PRODUCTION_PLAN).reduce((acc, curr) => acc + curr.quantity, 0);
    const totalInventory = filteredData.filter(d => d.type === DataType.INVENTORY).reduce((acc, curr) => acc + curr.quantity, 0);

    // Calculate Forecast Accuracy
    const forecastAccuracy = totalForecast > 0 
      ? Math.max(0, 100 - (Math.abs(totalSales - totalForecast) / totalForecast) * 100) 
      : 0;

    // Calculate Days of Cover (DOC)
    // We need avg sales per day for all products in filtered data
    const uniqueDates = Array.from(new Set(filteredData.filter(d => d.type === DataType.SALES).map(d => d.date)));
    const daysCount = uniqueDates.length || 1;
    const avgSalesPerDay = totalSales / daysCount;
    const daysOfCover = avgSalesPerDay > 0 ? totalInventory / avgSalesPerDay : 0;

    // Stock out risk count
    const products = Array.from(new Set(data.map(d => d.productName)));
    let stockOutRiskCount = 0;
    products.forEach(name => {
      const pInv = data.filter(d => d.productName === name && d.type === DataType.INVENTORY).reduce((acc, curr) => acc + curr.quantity, 0);
      const pSales = data.filter(d => d.productName === name && d.type === DataType.SALES).reduce((acc, curr) => acc + curr.quantity, 0);
      const pAvg = pSales / daysCount;
      if (pAvg > 0 && (pInv / pAvg) < 3) stockOutRiskCount++;
    });

    return {
      totalSales,
      totalForecast,
      totalProduction,
      totalInventory,
      salesVsForecast: totalForecast > 0 ? (totalSales / totalForecast) * 100 : 0,
      productionVsForecast: totalForecast > 0 ? (totalProduction / totalForecast) * 100 : 0,
      forecastAccuracy,
      daysOfCover,
      stockOutRiskCount
    };
  }, [filteredData, data]);

  const chartData = useMemo(() => {
    const dates = Array.from(new Set(filteredData.map(d => d.date))).sort();
    return dates.map((date) => {
      const dayData = filteredData.filter(d => d.date === date);
      return {
        date: format(parseISO(date as string), 'dd/MM'),
        sales: dayData.filter(d => d.type === DataType.SALES).reduce((acc, curr) => acc + curr.quantity, 0),
        forecast: dayData.filter(d => d.type === DataType.FORECAST).reduce((acc, curr) => acc + curr.quantity, 0),
        production: dayData.filter(d => d.type === DataType.PRODUCTION_PLAN).reduce((acc, curr) => acc + curr.quantity, 0),
        inventory: dayData.filter(d => d.type === DataType.INVENTORY).reduce((acc, curr) => acc + curr.quantity, 0),
      };
    });
  }, [filteredData]);

  const trendingProducts = useMemo(() => {
    // Only consider sales data for the performance list to avoid "Phòng Kế Hoạch" showing up
    const salesOnlyData = filteredData.filter(d => d.type === DataType.SALES);
    const products = Array.from(new Set(salesOnlyData.map(d => d.productName)));
    const today = new Date();
    
    return products.map(name => {
      const productSales = salesOnlyData.filter(d => d.productName === name);
      const latestDate = productSales.length > 0 ? productSales.sort((a, b) => b.date.localeCompare(a.date))[0].date : null;
      const currentSales = productSales.filter(d => d.date === latestDate).reduce((acc, curr) => acc + curr.quantity, 0);
      
      const pastDatesLimit = subDays(parseISO(latestDate || format(today, 'yyyy-MM-dd')), avgDays);
      const pastSales = productSales.filter(d => {
        const dDate = parseISO(d.date);
        return dDate >= pastDatesLimit && d.date !== latestDate;
      });
      
      const avgSales = pastSales.length > 0 ? pastSales.reduce((acc, curr) => acc + curr.quantity, 0) / avgDays : currentSales;
      const growth = avgSales > 0 ? ((currentSales - avgSales) / avgSales) * 100 : 0;

      // Get channel info from the latest sales record
      const latestRecord = productSales[0];

      return {
        productName: name,
        currentSales,
        avgSales,
        growth,
        isTrending: growth > 20,
        channel: latestRecord?.channel || 'N/A',
        factoryCode: latestRecord?.factoryCode || 'N/A',
        label: latestRecord?.label || ''
      };
    }).sort((a, b) => b.growth - a.growth);
  }, [filteredData, avgDays]);

  const channelDistribution = useMemo(() => {
    const ecomSales = filteredData.filter(d => d.channel === Channel.ECOM && d.type === DataType.SALES).reduce((acc, curr) => acc + curr.quantity, 0);
    const mtSales = filteredData.filter(d => d.channel === Channel.MT && d.type === DataType.SALES).reduce((acc, curr) => acc + curr.quantity, 0);
    return [
      { name: 'Ecom', value: ecomSales, color: '#10b981' },
      { name: 'MT', value: mtSales, color: '#3b82f6' }
    ];
  }, [filteredData]);

  const inventoryAlerts = useMemo(() => {
    const alerts: InventoryAlert[] = [];
    const products = Array.from(new Set(data.map(d => d.productName))) as string[];
    
    products.forEach(name => {
      const threshold = thresholds.find(t => t.productName === name)?.threshold || 0;
      if (threshold === 0) return;

      const productInventory = data.filter(d => d.productName === name && d.type === DataType.INVENTORY);
      const plants = Array.from(new Set(productInventory.map(d => d.factoryCode || 'N/A'))) as string[];

      plants.forEach(plant => {
        const currentStock = productInventory
          .filter(d => (d.factoryCode || 'N/A') === plant)
          .reduce((acc, curr) => acc + curr.quantity, 0);

        if (currentStock < threshold) {
          alerts.push({
            id: `${name}-${plant}-${Math.random().toString(36).substr(2, 9)}`,
            productName: name,
            factoryCode: plant,
            currentStock,
            threshold,
            timestamp: new Date().toISOString()
          });
        }
      });
    });

    return alerts.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [data, thresholds]);

  const updateThreshold = async (productName: string, threshold: number) => {
    if (user?.role !== UserRole.ADMIN) {
      alert("Chỉ quản trị viên mới có quyền cập nhật ngưỡng tồn kho.");
      return;
    }

    try {
      const thresholdRef = doc(db, 'threshold_records', productName.replace(/\//g, '_'));
      await setDoc(thresholdRef, {
        productName,
        threshold,
        updatedBy: auth.currentUser?.uid,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'threshold_records');
    }
  };

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>, uploadType: 'inventory' | 'production' | 'sales' | 'bom' | 'forecast', onSuccess: () => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadSuccess(false);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const jsonData = XLSX.utils.sheet_to_json(ws) as any[];

      if (uploadType !== 'bom') {
        const formattedData: SalesData[] = jsonData.map((row, index) => {
          let type = DataType.SALES;
          
          // Robust column name matching
          const getVal = (names: string[]) => {
            const key = Object.keys(row).find(k => {
              const lowerK = k.toLowerCase();
              return names.some(n => lowerK.includes(n.toLowerCase()));
            });
            return key ? row[key] : null;
          };

          let channel = getVal(['kênh', 'phòng ban', 'channel', 'dept', 'distribution']) || 'N/A';
          const productName = getVal(['sản phẩm', 'product', 'tên', 'material', 'material name']) || 'N/A';
          const factoryCode = getVal(['nhà máy', 'factory', 'mã', 'plant', 'plant code']) || 'N/A';
          
          // Specific quantity detection based on upload type
          let quantityVal: any = 0;
          if (uploadType === 'sales') {
            quantityVal = getVal(['outbound', 'bán hàng', 'sales', 'số lượng', 'qty', 'quantity']) || 0;
          } else if (uploadType === 'inventory') {
            quantityVal = getVal(['inventory', 'tồn kho', 'stock', 'số lượng', 'qty', 'quantity']) || 0;
          } else if (uploadType === 'production') {
            quantityVal = getVal(['production', 'sản xuất', 'plan', 'số lượng', 'qty', 'quantity']) || 0;
          } else if (uploadType === 'forecast') {
            quantityVal = getVal(['forecast', 'dự báo', 'số lượng', 'qty', 'quantity']) || 0;
          } else {
            quantityVal = getVal(['số lượng', 'qty', 'quantity', 'amount', 'stock']) || 0;
          }

          if (typeof quantityVal === 'string') {
            quantityVal = quantityVal.replace(/,/g, '');
          }
          const quantity = Number(quantityVal) || 0;
          
          let date = getVal(['ngày', 'date', 'time', 'posting', 'finish', 'issue', 'goods issue']) || format(new Date(), 'yyyy-MM-dd');
          
          // Handle Excel date numbers
          if (typeof date === 'number') {
            const dateObj = XLSX.SSF.parse_date_code(date);
            date = `${dateObj.y}-${String(dateObj.m).padStart(2, '0')}-${String(dateObj.d).padStart(2, '0')}`;
          }
          const label = getVal(['nhãn', 'label', 'tag', 'brand']) || '';

          if (uploadType === 'inventory') {
            type = DataType.INVENTORY;
            channel = Channel.PLANNING;
          } else if (uploadType === 'production') {
            type = DataType.PRODUCTION_PLAN;
            channel = Channel.PLANNING;
          } else if (uploadType === 'forecast') {
            type = DataType.FORECAST;
            // Try to detect channel for forecast too
            if (channel === 'N/A' || channel === Channel.PLANNING) {
              const rowStr = JSON.stringify(row).toLowerCase();
              if (rowStr.includes('ecom')) channel = Channel.ECOM;
              else if (rowStr.includes('mt')) channel = Channel.MT;
              else channel = Channel.PLANNING; // Default for global forecast
            } else {
              const cStr = String(channel).toLowerCase();
              if (cStr.includes('ecom')) channel = Channel.ECOM;
              else if (cStr.includes('mt')) channel = Channel.MT;
            }
          } else if (uploadType === 'sales') {
            type = DataType.SALES;
            // Try to detect channel if N/A
            if (channel === 'N/A') {
              const rowStr = JSON.stringify(row).toLowerCase();
              if (rowStr.includes('ecom')) channel = Channel.ECOM;
              else if (rowStr.includes('mt')) channel = Channel.MT;
              else channel = Channel.MT; // Default
            } else {
              // Normalize channel names
              const cStr = String(channel).toLowerCase();
              if (cStr.includes('ecom')) channel = Channel.ECOM;
              else if (cStr.includes('mt')) channel = Channel.MT;
            }
          }

          return {
            id: `upload-${Date.now()}-${index}`,
            date: String(date),
            productName: String(productName),
            factoryCode: String(factoryCode),
            quantity: quantity,
            channel: channel,
            type: type,
            label: String(label),
            category: '',
          };
        });

        const filteredUpload = formattedData.filter(d => {
          if (user?.role === UserRole.ADMIN) return true;
          if (user?.role === UserRole.ECOM && d.channel === Channel.ECOM) return true;
          if (user?.role === UserRole.MT && d.channel === Channel.MT) return true;
          if (user?.role === UserRole.PLANNING && d.channel === Channel.PLANNING) return true;
          return false;
        });

        if (filteredUpload.length < formattedData.length && user?.role !== UserRole.ADMIN) {
          alert(`Bạn chỉ có quyền nhập dữ liệu cho phạm vi của mình. Một số dòng không hợp lệ đã bị loại bỏ.`);
        }

        if (filteredUpload.length === 0) {
          alert("Không có dữ liệu hợp lệ để tải lên dựa trên quyền hạn của bạn.");
          return;
        }

        // Save to Firestore
        const saveToFirestore = async () => {
          try {
            const CHUNK_SIZE = 450;
            for (let i = 0; i < filteredUpload.length; i += CHUNK_SIZE) {
              const chunk = filteredUpload.slice(i, i + CHUNK_SIZE);
              const batch = writeBatch(db);
              chunk.forEach(record => {
                const newDocRef = doc(collection(db, 'sales_records'));
                batch.set(newDocRef, {
                  ...record,
                  createdBy: auth.currentUser?.uid,
                  createdAt: serverTimestamp()
                });
              });
              await batch.commit();
            }
            setIsUploading(false);
            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 3000);
            onSuccess();
          } catch (error) {
            setIsUploading(false);
            handleFirestoreError(error, OperationType.WRITE, 'sales_records');
          }
        };
        
        saveToFirestore();
      } else {
        if (user?.role !== UserRole.ADMIN) {
          alert("Chỉ quản trị viên mới có quyền cập nhật BOM nguyên vật liệu.");
          return;
        }
        const newBoms: ProductBOM[] = jsonData.map((row) => {
          const productName = row['Tên sản phẩm'] || row['Sản phẩm'] || row['Parent Material'] || 'N/A';
          const items: BOMItem[] = [];
          
          Object.keys(row).forEach(key => {
            const lowerKey = key.toLowerCase();
            if (
              lowerKey.includes('nguyên vật liệu') || 
              lowerKey.includes('nvl') || 
              lowerKey.includes('component') ||
              (lowerKey.includes('material') && !lowerKey.includes('parent'))
            ) {
              const val = row[key];
              if (val && !isNaN(Number(val))) {
                items.push({
                  materialName: key,
                  quantityPerUnit: Number(val),
                  unit: lowerKey.includes('kg') ? 'kg' : 'pcs'
                });
              }
            }
          });

          return { productName, items };
        });

        // Save BOMs to Firestore
        const saveBOMs = async () => {
          try {
            const CHUNK_SIZE = 450;
            for (let i = 0; i < newBoms.length; i += CHUNK_SIZE) {
              const chunk = newBoms.slice(i, i + CHUNK_SIZE);
              const batch = writeBatch(db);
              chunk.forEach(bom => {
                const bomRef = doc(db, 'bom_records', bom.productName.replace(/\//g, '_'));
                batch.set(bomRef, {
                  ...bom,
                  updatedBy: auth.currentUser?.uid,
                  updatedAt: serverTimestamp()
                });
              });
              await batch.commit();
            }
            setIsUploading(false);
            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 3000);
            onSuccess();
          } catch (error) {
            setIsUploading(false);
            handleFirestoreError(error, OperationType.WRITE, 'bom_records');
          }
        };

        saveBOMs();
      }
    };
    reader.readAsBinaryString(file);
    if (e.target) e.target.value = '';
  }, [user]);

  const clearFilters = useCallback(() => {
    setFilterChannel('all');
    setFilterLabel('all');
    setFilterPlant('all');
    setFilterPlantSearch('');
    setFilterSearch('');
    setStartDate('');
    setEndDate('');
  }, []);

  const clearAllData = useCallback(async () => {
    console.log('clearAllData triggered');
    if (!user) {
      console.log('No user found');
      return;
    }
    if (!window.confirm('Bạn có chắc chắn muốn xóa TOÀN BỘ dữ liệu đã nhập? Hành động này không thể hoàn tác.')) {
      console.log('User cancelled confirmation');
      return;
    }

    setIsLoading(true);
    console.log('Starting deletion process...');
    try {
      const collections = ['sales_records', 'bom_records', 'threshold_records'];
      let totalDeleted = 0;
      
      for (const colName of collections) {
        console.log(`Fetching documents from ${colName} (Server)...`);
        // Use getDocsFromServer to bypass cache and ensure we see all docs
        const querySnapshot = await getDocsFromServer(collection(db, colName));
        const docs = querySnapshot.docs;
        console.log(`Found ${docs.length} documents in ${colName}`);
        
        if (docs.length === 0) continue;

        // Delete in batches of 100 for better reliability
        for (let i = 0; i < docs.length; i += 100) {
          const batch = writeBatch(db);
          const chunk = docs.slice(i, i + 100);
          chunk.forEach((doc) => {
            batch.delete(doc.ref);
          });
          await batch.commit();
          totalDeleted += chunk.length;
          console.log(`Successfully deleted batch of ${chunk.length} from ${colName}`);
        }
      }
      
      console.log(`Total documents deleted: ${totalDeleted}`);
      alert(`Đã xóa thành công ${totalDeleted} bản ghi.`);
      
      // Manually clear state to ensure UI updates immediately
      setData([]);
      setBomData([]);
      setThresholds([]);
    } catch (error) {
      console.error('Error clearing data:', error);
      alert('Không thể xóa dữ liệu. Lỗi: ' + (error instanceof Error ? error.message : String(error)));
    }
    setIsLoading(false);
  }, [user]);

  return {
    data,
    bomData,
    isLoading,
    filterChannel,
    setFilterChannel,
    filterLabel,
    setFilterLabel,
    filterPlant,
    setFilterPlant,
    filterPlantSearch,
    setFilterPlantSearch,
    filterSearch,
    setFilterSearch,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    avgDays,
    setAvgDays,
    bomQuantity,
    setBomQuantity,
    selectedBomProduct,
    setSelectedBomProduct,
    filteredData,
    channels,
    labels,
    plants,
    stats,
    chartData,
    trendingProducts,
    channelDistribution,
    inventoryAlerts,
    thresholds,
    isUploading,
    uploadSuccess,
    updateThreshold,
    handleFileUpload,
    clearFilters,
    clearAllData
  };
}
