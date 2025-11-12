// dataFactories/HotelDataFactory.js
import { faker } from '@faker-js/faker';
import HotelDTO from '../dataObjects/hotelDTO.js';
import HOTEL_ENTRIES from '../data/hotel.json' assert { type: 'json' };
import AppHelper from '../utils/helpers/uiHelpers.js';

const { getRandomItem, futureDayMonthYearDate } = AppHelper;
const HOTEL_CONFIG = Object.fromEntries(HOTEL_ENTRIES.map(entry => [entry.type, entry]));

export default class HotelDataFactory {
  static getData() {
    const dto = new HotelDTO();

    dto.city = getRandomItem(HOTEL_CONFIG.cities?.cities ?? []);
    dto.roomType = 'Standard';
    dto.checkIn = futureDayMonthYearDate(HOTEL_CONFIG.defaults?.checkInOffsetDays ?? 2);
    dto.checkOut = futureDayMonthYearDate(HOTEL_CONFIG.defaults?.checkOutOffsetDays ?? 3);
    dto.guests = HOTEL_CONFIG.defaults?.guests ?? 2;
    dto.firstName = faker.person.firstName();
    dto.lastName = faker.person.lastName();
    dto.email = faker.internet.email().toLowerCase();
    dto.phone = faker.string.numeric(10);
    dto.address = faker.location.streetAddress();

    return dto;
  }
}
