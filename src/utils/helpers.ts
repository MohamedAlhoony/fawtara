export const phoneRegex = /^(91|92|93|94|95)\d{7}$/; // local phone number regex
export const globalPhoneRegex =
  /^(?:\+\d{1,3}\d{7,14}|(091|092|093|094|095)\d{7})$/; // global and local phone number regex
export const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; // Email regex
export const passwordRegex =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d])[A-Za-z\d\W]{8,}$/;

// 13-digit national number (digits only)
export const nationalNoRegex = /^\d{12}$/;

// Passport: 6–8 chars, uppercase letters and digits
export const passportRegex = /^[A-Z0-9]{6,8}$/;

export const formatDate = (data: Date | string, locale: string) => {
  if (!data) {
    return locale === "en" ? "Not value" : "غير متوفر";
  }
  const d = new Date(data);
  if (!d || isNaN(d.getTime())) {
    return locale === "en" ? "Not valid date" : "تاريخ غير صالح";
  }
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  let ampm;
  if (locale === "ar") {
    ampm = hours >= 12 ? "م" : "ص";
  } else {
    ampm = hours >= 12 ? "PM" : "AM";
  }
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 should be 12

  const time = `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
  return `${day}-${month}-${year} ${time}`;
};
