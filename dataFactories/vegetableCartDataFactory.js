import VegetableCartDTO from '../dataObjects/vegetableCartDTO.js';
import CFG from '../data/vegetables.json' assert { type: 'json' };

const scenario = type => (CFG.scenarios).find(entry => entry.type === type);

export default class VegetableCartDataFactory {
  static getCart(type = 'singleVeg') {
    const dto = new VegetableCartDTO();
    const selected = scenario(type);

    switch (type) {
      case 'multipleVeg':
        dto.items = selected?.items ?? [];
        dto.name = dto.items.map(i => i.name);
        break;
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
