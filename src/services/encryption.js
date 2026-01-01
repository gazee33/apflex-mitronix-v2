import CryptoJS from "crypto-js";

const aesKeyBase64 = import.meta.env.VITE_AES_KEY;
const aesIvBase64 = import.meta.env.VITE_AES_IV;
const aesStatusEnv = import.meta.env.VITE_AES_STATUS;

export const aesStatus = aesStatusEnv === "true" || aesStatusEnv === true;

const key = CryptoJS.enc.Base64.parse(aesKeyBase64);
const iv = CryptoJS.enc.Base64.parse(aesIvBase64);

export function encryptData(plainText) {
  if (!aesStatus) {
    return plainText;
  }

  const encrypted = CryptoJS.AES.encrypt(plainText, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
}

export function decryptData(encryptedText, returnString = false) {
  if (!aesStatus) {
    return encryptedText;
  }

  const decrypted = CryptoJS.AES.decrypt(encryptedText, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  if (returnString) {
    return decrypted.toString(CryptoJS.enc.Utf8);
  }
  return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
}

export function encryptHashMapData(data) {
  if (!aesStatus) {
    return data;
  }

  const encryptedData = {};
  for (const key in data) {
    if (data.hasOwnProperty(key)) {
      encryptedData[key] = encryptData(JSON.stringify(data[key]));
    }
  }
  return encryptedData;
}

export function decryptHashMapData(encryptedData) {
  if (!aesStatus) {
    return encryptedData;
  }

  const decryptedData = {};
  for (const key in encryptedData) {
    if (encryptedData.hasOwnProperty(key)) {
      decryptedData[key] = decryptData(encryptedData[key], true);
    }
  }
  return decryptedData;
}

export function encryptFile(file) {
  if (!aesStatus) {
    return Promise.resolve(file);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function (e) {
      const arrayBuffer = e.target.result;
      const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);

      const encrypted = CryptoJS.AES.encrypt(wordArray, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      const encryptedWords = encrypted.ciphertext;
      const encryptedArrayBuffer = wordArrayToArrayBuffer(encryptedWords);

      const encryptedFile = new File([encryptedArrayBuffer], file.name, {
        type: file.type,
      });

      resolve(encryptedFile);
    };
    reader.onerror = function (e) {
      reject(e);
    };
    reader.readAsArrayBuffer(file);
  });
}

export function encryptFormData(formData) {
  if (!aesStatus) {
    return formData;
  }

  const encryptedFormData = new FormData();
  const groupedFields = {};

  for (let [key, value] of formData.entries()) {
    const match = key.match(/(\w+)\[\d+\]/);
    if (match) {
      const fieldName = match[1];
      if (!groupedFields[fieldName]) {
        groupedFields[fieldName] = [];
      }
      groupedFields[fieldName].push(value);
    } else if (value instanceof File) {
      encryptedFormData.append(key, value, value.name);
    } else {
      const encryptedValue = encryptData(value.toString());
      encryptedFormData.append(key, encryptedValue);
    }
  }

  for (let fieldName in groupedFields) {
    const arrayValues = groupedFields[fieldName];
    const arrayAsString = JSON.stringify(arrayValues);
    const encryptedArray = encryptData(arrayAsString);
    encryptedFormData.append(fieldName, encryptedArray);
  }

  return encryptedFormData;
}

function wordArrayToArrayBuffer(wordArray) {
  const wordArrayLength = wordArray.sigBytes;
  const u8array = new Uint8Array(wordArrayLength);

  let index = 0;
  for (let i = 0; i < wordArray.words.length; i++) {
    let word = wordArray.words[i];
    u8array[index++] = (word >> 24) & 0xff;
    if (index >= wordArrayLength) break;
    u8array[index++] = (word >> 16) & 0xff;
    if (index >= wordArrayLength) break;
    u8array[index++] = (word >> 8) & 0xff;
    if (index >= wordArrayLength) break;
    u8array[index++] = word & 0xff;
    if (index >= wordArrayLength) break;
  }
  return u8array.buffer;
}
