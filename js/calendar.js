(function () {
  const months = [
    { name: 'January', hindi: 'जनवरी', code: 'Jan' },
    { name: 'February', hindi: 'फरवरी', code: 'Feb' },
    { name: 'March', hindi: 'मार्च', code: 'Mar' },
    { name: 'April', hindi: 'अप्रैल', code: 'Apr' },
    { name: 'May', hindi: 'मई', code: 'May' },
    { name: 'June', hindi: 'जून', code: 'Jun' },
    { name: 'July', hindi: 'जुलाई', code: 'Jul' },
    { name: 'August', hindi: 'अगस्त', code: 'Aug' },
    { name: 'September', hindi: 'सितंबर', code: 'Sep' },
    { name: 'October', hindi: 'अक्टूबर', code: 'Oct' },
    { name: 'November', hindi: 'नवंबर', code: 'Nov' },
    { name: 'December', hindi: 'दिसंबर', code: 'Dec' }
  ];

  function imagePath(calendar, index) {
    if (calendar.images) return '/' + calendar.images[index];
    return '/' + calendar.assets + '/' + calendar.imagePrefix + months[index].code + '.jpg';
  }

  function jumpToMonth(index) {
    const slide = document.getElementById('slide-' + index);
    const slider = document.getElementById('calendar-slider');
    if (slide && slider) {
      slider.scrollTo({ left: slide.offsetLeft, behavior: 'smooth' });
      const section = document.getElementById('slider-section');
      if (section) section.scrollIntoView({ behavior: 'smooth' });
    } else {
      const card = document.getElementById('month-' + index);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function renderSlider(calendar) {
    const slider = document.getElementById('calendar-slider');
    if (!slider) return;

    slider.innerHTML = months.map((month, index) => {
      const image = imagePath(calendar, index);
      return '<div class="min-w-full snap-center flex flex-col items-center relative" id="slide-' + index + '">' +
        '<div class="w-full bg-raj-royal text-white py-2 text-center font-bold font-hindi text-lg">' + month.name + ' / ' + month.hindi + ' ' + calendar.year + '</div>' +
        '<a href="' + image + '" target="_blank" rel="noopener noreferrer" aria-label="Preview ' + month.name + ' ' + calendar.year + ' calendar image">' +
        '<img src="' + image + '" alt="Rajasthan Government Calendar ' + month.name + ' ' + calendar.year + '" class="w-full h-auto object-contain" loading="' + (index === 0 ? 'eager' : 'lazy') + '" decoding="async">' +
        '</a><a href="' + image + '" download class="my-2 text-sm font-semibold text-raj-royal underline">Download ' + month.name + ' calendar image</a></div>';
    }).join('');
  }

  function renderGallery(calendar) {
    const gallery = document.querySelector('#calendar-grid .grid');
    if (!gallery) return;

    gallery.innerHTML = months.map((month, index) => {
      const image = imagePath(calendar, index);
      return '<article id="month-' + index + '" class="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">' +
        '<a href="' + image + '" target="_blank" rel="noopener noreferrer" aria-label="Preview ' + month.name + ' ' + calendar.year + ' calendar image">' +
        '<img src="' + image + '" alt="Rajasthan Government Calendar ' + month.name + ' ' + calendar.year + '" class="aspect-[3/4] w-full object-contain bg-gray-50" loading="lazy" decoding="async"></a>' +
        '<div class="flex items-center justify-between gap-2 p-3"><button type="button" class="font-semibold text-gray-800 hover:text-raj-pink" data-month-index="' + index + '">' + month.name + '</button>' +
        '<a href="' + image + '" download class="text-sm font-semibold text-raj-royal underline">Download</a></div></article>';
    }).join('');

    gallery.querySelectorAll('[data-month-index]').forEach((button) => {
      button.addEventListener('click', () => jumpToMonth(Number(button.dataset.monthIndex)));
    });
  }

  function renderYearPage(calendar, years) {
    const yearLinks = document.getElementById('calendar-year-links');
    if (yearLinks) {
      yearLinks.innerHTML = '<span class="mr-1 font-semibold">Other calendar years:</span>' + years.map((item) =>
        '<a href="/calendar/' + item.year + '/" class="underline hover:text-rose-700"' + (item.year === calendar.year ? ' aria-current="page"' : '') + '>' + item.year + '</a>'
      ).join('');
    }

    const nav = document.getElementById('month-navigation');
    if (nav) {
      nav.innerHTML = months.map((month, index) =>
        '<a class="rounded-full border border-gray-200 px-3 py-1 text-sm font-semibold hover:border-rose-700 hover:text-rose-700" href="#month-' + index + '">' + month.name + '</a>'
      ).join('');
    }

    const gallery = document.getElementById('year-months');
    if (gallery) {
      gallery.innerHTML = months.map((month, index) => {
        const image = imagePath(calendar, index);
        return '<article id="month-' + index + '" class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">' +
          '<h2 class="bg-blue-900 px-4 py-3 text-center text-lg font-bold text-white">' + month.name + ' ' + calendar.year + ' / ' + month.hindi + '</h2>' +
          '<a href="' + image + '" target="_blank" rel="noopener noreferrer" aria-label="Preview Rajasthan Calendar ' + month.name + ' ' + calendar.year + '">' +
          '<img src="' + image + '" alt="Rajasthan Government Calendar ' + month.name + ' ' + calendar.year + '" class="w-full h-auto object-contain" loading="lazy" decoding="async"></a>' +
          '<div class="flex flex-wrap justify-center gap-3 p-4"><a href="' + image + '" target="_blank" rel="noopener noreferrer" class="rounded-lg border border-blue-900 px-4 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-50">Preview image</a>' +
          '<a href="' + image + '" download class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Download image</a></div></article>';
      }).join('');
    }

    const pdf = document.getElementById('year-pdf');
    if (pdf) {
      const pdfUrl = '/' + calendar.pdf;
      const viewer = document.getElementById('year-pdf-viewer');
      const download = document.getElementById('year-pdf-download');
      if (viewer) viewer.setAttribute('data', pdfUrl);
      if (download) download.setAttribute('href', pdfUrl);
      const fallback = document.getElementById('year-pdf-fallback');
      if (fallback) fallback.setAttribute('href', pdfUrl);
    }
  }

  function updateHeaderPdfLinks(pdfUrl) {
    const header = document.getElementById('header-container');
    const update = () => {
      if (!header) return;
      header.querySelectorAll('[data-calendar-pdf]').forEach((link) => {
        if (link.getAttribute('href') !== pdfUrl) link.setAttribute('href', pdfUrl);
      });
    };
    update();
    if (header) {
      const observer = new MutationObserver(update);
      observer.observe(header, { childList: true, subtree: true });
    }
  }

  function populateYearSelect(years, selectedYear) {
    document.querySelectorAll('[data-year-select]').forEach((select) => {
      select.innerHTML = years.map((calendar) =>
        '<option value="' + calendar.year + '"' + (calendar.year === selectedYear ? ' selected' : '') + '>' + calendar.year + '</option>'
      ).join('');
      select.addEventListener('change', () => {
        window.location.href = '/calendar/' + select.value + '/';
      });
    });
  }

  function updateHomeMetadata(year) {
    const title = 'Rajasthan Government Calendar ' + year + ' - Official Holidays & Dates';
    const description = 'View the Rajasthan Government Calendar ' + year + ' with month-wise calendar images, holidays, and a free PDF download.';
    document.title = title;
    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) descriptionTag.setAttribute('content', description);
    document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach((tag) => tag.setAttribute('content', title));
    document.querySelectorAll('meta[property="og:description"], meta[name="twitter:description"]').forEach((tag) => tag.setAttribute('content', description));
    const heading = document.getElementById('calendar-heading');
    if (heading) heading.textContent = 'Rajasthan Government Calendar ' + year + ' – Official Holidays & Dates';
    const gridHeading = document.getElementById('calendar-grid-heading');
    if (gridHeading) gridHeading.textContent = 'Browse All 12 Months – Rajasthan Calendar ' + year;
    const badge = document.querySelector('#slider-section .text-center.mb-6 > span');
    if (badge) badge.textContent = 'Official ' + year + ' Calendar';
  }

  async function initialize() {
    const response = await fetch('/calendar-years.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Unable to load available calendar years (' + response.status + ').');
    const data = await response.json();
    if (!Array.isArray(data.years) || data.years.length === 0) throw new Error('No calendar years are configured.');

    const years = data.years.slice().sort((a, b) => a.year - b.year);
    const pageYear = document.body.dataset.calendarYear;
    let calendar;
    if (pageYear) {
      calendar = years.find((item) => String(item.year) === pageYear);
      if (!calendar) throw new Error('Calendar year ' + pageYear + ' is not configured.');
    } else {
      const currentYear = new Date().getFullYear();
      calendar = years.find((item) => item.year === currentYear) ||
        years.filter((item) => item.year <= currentYear).pop() || years[years.length - 1];
      updateHomeMetadata(calendar.year);
    }

    populateYearSelect(years, calendar.year);
    renderSlider(calendar);
    renderGallery(calendar);
    renderYearPage(calendar, years);
    updateHeaderPdfLinks('/' + calendar.pdf);

    if (!pageYear && calendar.year === new Date().getFullYear()) {
      const slider = document.getElementById('calendar-slider');
      const month = document.getElementById('slide-' + new Date().getMonth());
      if (slider && month) {
        requestAnimationFrame(() => slider.scrollTo({ left: month.offsetLeft, behavior: 'auto' }));
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initialize().catch((error) => {
      console.error('Calendar initialization failed:', error);
      const notice = document.getElementById('calendar-load-error');
      if (notice) {
        notice.hidden = false;
        notice.textContent = 'Calendar data could not be loaded. Please refresh the page.';
      }
    });
  });
})();
