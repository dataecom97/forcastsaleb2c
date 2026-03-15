import * as XLSX from 'xlsx';

export const downloadTemplate = (type: 'inventory' | 'production' | 'sales' | 'bom' | 'forecast') => {
  let data: any[] = [];
  let fileName = '';

  const sampleDate = new Date().toISOString().split('T')[0];

  switch (type) {
    case 'inventory':
      fileName = 'Actual_Inventory_Template.xlsx';
      data = [
        {
          'Material Name': 'Sản phẩm A',
          'Plant Code': 'WH01',
          'Actual Inventory': 1500,
          'Posting Date': sampleDate,
          'Brand Label': 'Brand X'
        },
        {
          'Material Name': 'Sản phẩm B',
          'Plant Code': 'WH01',
          'Actual Inventory': 800,
          'Posting Date': sampleDate,
          'Brand Label': 'Brand Y'
        }
      ];
      break;
    case 'production':
      fileName = 'Production_Plan_Template.xlsx';
      data = [
        {
          'Material Name': 'Sản phẩm A',
          'Plant Code': 'FAC1',
          'Production Plan Quantity': 500,
          'Finish Date': sampleDate,
          'Brand Label': 'Brand X'
        },
        {
          'Material Name': 'Sản phẩm B',
          'Plant Code': 'FAC1',
          'Production Plan Quantity': 300,
          'Finish Date': sampleDate,
          'Brand Label': 'Brand Y'
        }
      ];
      break;
    case 'sales':
      fileName = 'Total_Outbound_Template.xlsx';
      data = [
        {
          'Material Name': 'Sản phẩm A',
          'Plant Code': 'WH01',
          'Outbound Quantity': 120,
          'Distribution Channel': 'Retail',
          'Goods Issue Date': sampleDate,
          'Brand Label': 'Brand X'
        },
        {
          'Material Name': 'Sản phẩm B',
          'Plant Code': 'WH01',
          'Outbound Quantity': 85,
          'Distribution Channel': 'E-Commerce',
          'Goods Issue Date': sampleDate,
          'Brand Label': 'Brand Y'
        }
      ];
      break;
    case 'forecast':
      fileName = 'Total_Forecast_Template.xlsx';
      data = [
        {
          'Material Name': 'Sản phẩm A',
          'Plant Code': 'WH01',
          'Forecast Quantity': 200,
          'Forecast Date': sampleDate,
          'Brand Label': 'Brand X'
        },
        {
          'Material Name': 'Sản phẩm B',
          'Plant Code': 'WH01',
          'Forecast Quantity': 150,
          'Forecast Date': sampleDate,
          'Brand Label': 'Brand Y'
        }
      ];
      break;
    case 'bom':
      fileName = 'BOM_Template.xlsx';
      data = [
        {
          'Parent Material': 'Sản phẩm A',
          'Component Material': 'Bao bì 01',
          'Quantity': 1
        },
        {
          'Parent Material': 'Sản phẩm A',
          'Component Material': 'Nắp chai',
          'Quantity': 1
        },
        {
          'Parent Material': 'Sản phẩm A',
          'Component Material': 'Nhãn dán',
          'Quantity': 1.1
        }
      ];
      break;
  }

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Template");
  XLSX.writeFile(wb, fileName);
};
