export const site = {
  name: 'Честный Автосервис',
  city: 'Ногинск',
  address: 'ш. Энтузиастов, 64Ж, Ногинск',
  streetAddress: 'ш. Энтузиастов, 64Ж',
  phone: '+7 (985) 719-10-00',
  phoneSecondary: '+7 (919) 722-07-02',
  phones: ['+7 (985) 719-10-00', '+7 (919) 722-07-02'],
  workHours: 'Пн-Пт: 10:00-19:00, Сб-Вс: выходной',
  workHoursDetailed: [
    { day: 'Понедельник', hours: '10:00-19:00' },
    { day: 'Вторник', hours: '10:00-19:00' },
    { day: 'Среда', hours: '10:00-19:00' },
    { day: 'Четверг', hours: '10:00-19:00' },
    { day: 'Пятница', hours: '10:00-19:00' },
    { day: 'Суббота', hours: 'Выходной' },
    { day: 'Воскресенье', hours: 'Выходной' }
  ],
  whatsapp: '+7 (985) 719-10-00',
  telegram: '[TELEGRAM]',
  email: '[EMAIL]',
  mapUrl: 'https://yandex.ru/maps/-/CPgJUI6M',
  mapEmbedUrl:
    'https://yandex.ru/map-widget/v1/?mode=search&text=%D0%A7%D0%B5%D1%81%D1%82%D0%BD%D1%8B%D0%B9%20%D0%90%D0%B2%D1%82%D0%BE%D1%81%D0%B5%D1%80%D0%B2%D0%B8%D1%81%2C%20%D0%9D%D0%BE%D0%B3%D0%B8%D0%BD%D1%81%D0%BA%2C%20%D1%88.%20%D0%AD%D0%BD%D1%82%D1%83%D0%B7%D0%B8%D0%B0%D1%81%D1%82%D0%BE%D0%B2%2C%2064%D0%96&z=16',
  operatorRequisites: '[ИНН / ОГРН / РЕКВИЗИТЫ ОПЕРАТОРА ПДН]'
};

const onlyDigits = (value: string) => value.replace(/\D/g, '');
const isPlaceholder = (value: string) => value.startsWith('[');

const primaryPhone = onlyDigits(site.phone);
const secondaryPhone = onlyDigits(site.phoneSecondary);

export const contactLinks = {
  phone: `tel:+${primaryPhone}`,
  phoneSecondary: `tel:+${secondaryPhone}`,
  whatsapp: `https://wa.me/${onlyDigits(site.whatsapp)}`,
  telegram: isPlaceholder(site.telegram) ? '' : `https://t.me/${site.telegram.replace(/^@/, '')}`,
  email: isPlaceholder(site.email) ? '' : `mailto:${site.email}`,
  route: site.mapUrl
};

export const navItems = [
  { href: '#services', label: 'Услуги' },
  { href: '#prices', label: 'Цены' },
  { href: '#process', label: 'Как работаем' },
  { href: '#reviews', label: 'Отзывы' },
  { href: '#contacts', label: 'Контакты' }
];
