// dataFactories/UserDataFactory.js
import UserDTO from '../dataObjects/userDTO.js';
import CFG from '../data/users.json' assert { type: 'json' };

const scenario = type => (CFG.scenarios).find(entry => entry.type === type);

export default class UserDataFactory {
  static getData(type = 'valid') {
    const dto = new UserDTO();

    const validCredentials = scenario('userLogin');
    const invalidCredentials = scenario('userInvalid');
    const invalidEmailList = scenario('invalidEmailList')?.values ?? ['invalid-email'];
    const strongPassword = scenario('passwordStrong')?.value ?? 'P@ssw0rd!';

    switch (type) {
      case 'invalidEmail':
        dto.email = invalidEmailList[0] ?? 'invalid-email';
        dto.password = strongPassword;
        break;

      case 'invalidCredentials':
        dto.email = invalidCredentials?.email ?? 'nonexistent@example.com';
        dto.password = invalidCredentials?.password ?? 'wrongpassword';
        break;

      case 'empty':
        dto.email = '';
        dto.password = '';
        break;

      default:
        dto.email = validCredentials?.email ?? '';
        dto.password = validCredentials?.password ?? '';
        break;
    }

    return dto;
  }
}
