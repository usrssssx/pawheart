export const templates = {
  donationReceived: (dogName: string, amount: number) => ({
    subject: "Спасибо за помощь PawHeart",
    body: `Ваш донат ${amount} ₽ для ${dogName} получен.`
  }),
  applicationReceived: (dogName: string) => ({
    subject: "Заявка на усыновление принята",
    body: `Мы получили вашу заявку на ${dogName}. Статус можно отслеживать в кабинете.`
  }),
  recurringSuccess: (dogName: string, amount: number) => ({
    subject: "PawHeart: автодонат прошёл успешно",
    body: `Спасибо! Мы получили ваш автодонат на сумму ${amount} ₽ для ${dogName}.`
  })
};
