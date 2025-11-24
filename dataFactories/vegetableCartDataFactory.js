import VegetableCartDTO from '../dataObjects/vegetableCartDTO.js';
import vegetableData from '../data/vegetables.json' assert { type: 'json' };

const getScenarioByType = type => (vegetableData.scenarios).find(entry => entry.type === type);

export default class VegetableCartDataFactory {
  static getData(type = 'singleVeg') {
    const dto = new VegetableCartDTO();
    const selected = getScenarioByType(type);

    switch (type) {
      case 'multipleVeg':
      case 'multiQtyVeg':
        dto.items = selected?.items ?? [];
        dto.name = dto.items.map(i => i.name);
        break;
      case 'invalidVeg':
        dto.name = selected?.items[0]?.name ?? '';
        dto.items = selected?.items ?? [];
        break;
      default: 
        dto.items = selected?.items ?? [];
        dto.name = dto.items[0]?.name ?? '';
        break;
    }
    return dto;
  }
}
