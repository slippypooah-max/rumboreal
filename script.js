const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && revealItems.length) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.14 });

    revealItems.forEach((item) => observer.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add('visible'));
}

const checkoutForm = document.querySelector('[data-checkout-form]');

if (checkoutForm) {
    const summaryPriceNodes = document.querySelectorAll('[data-summary-price]');
    const summaryProductNodes = document.querySelectorAll('[data-summary-product]');
    const summaryColorNodes = document.querySelectorAll('[data-summary-color]');
    const summaryDeliveryNodes = document.querySelectorAll('[data-summary-delivery]');
    const summaryTotalNodes = document.querySelectorAll('[data-summary-total]');
    const summaryColorPrice = document.querySelector('[data-summary-color-price]');
    const summaryDeliveryPrice = document.querySelector('[data-summary-delivery-price]');
    const fallbackBasePrice = Number(checkoutForm.dataset.basePrice || 0);

    const getSelected = (name) => checkoutForm.querySelector(`input[name="${name}"]:checked`);
    const getPrice = (input) => Number(input?.dataset.price || 0);
    const formatCad = (value) => `${value.toFixed(2)} CAD`;

    const setText = (nodes, value, animate = false) => {
        nodes.forEach((node) => {
            if (!node || node.textContent === value) return;
            node.textContent = value;
            if (animate) {
                node.classList.remove('pulse');
                void node.offsetWidth;
                node.classList.add('pulse');
            }
        });
    };

    let hydrated = false;

    const updateSummary = () => {
        const product = getSelected('product');
        const color = getSelected('color');
        const delivery = getSelected('delivery');

        const basePrice = getPrice(product) || fallbackBasePrice;
        const colorPrice = getPrice(color);
        const deliveryPrice = getPrice(delivery);
        const total = basePrice + colorPrice + deliveryPrice;
        const animate = hydrated;

        // Use i18n if available
        const langDict = (typeof window.i18n !== 'undefined' && typeof window.currentLang !== 'undefined') 
            ? window.i18n[window.currentLang] : null;

        const getTrans = (key, fallback) => langDict && langDict[key] ? langDict[key] : fallback;

        // Map inputs to their i18n keys
        const productKey = product?.dataset.i18nKey || 'index.model_cabin';
        const colorKey = color?.dataset.i18nKey || 'build.color_navy';
        const deliveryKey = delivery?.dataset.i18nKey || 'build.ship_standard';

        setText(summaryPriceNodes, formatCad(basePrice), animate);
        setText(summaryProductNodes, getTrans(productKey, product?.dataset.label || 'Cabin'), animate);
        setText(summaryColorNodes, getTrans(colorKey, color?.dataset.label || 'Night Navy'), animate);
        setText(summaryDeliveryNodes, getTrans(deliveryKey, delivery?.dataset.label || 'Standard / 5-8 days'), animate);
        setText(summaryTotalNodes, formatCad(total), animate);

        const inclText = langDict && langDict['build.included'] ? langDict['build.included'] : 'Included';

        if (summaryColorPrice) {
            summaryColorPrice.textContent = colorPrice ? `+${formatCad(colorPrice)}` : inclText;
        }

        if (summaryDeliveryPrice) {
            summaryDeliveryPrice.textContent = deliveryPrice ? `+${formatCad(deliveryPrice)}` : inclText;
        }

        hydrated = true;
    };

    checkoutForm.addEventListener('change', updateSummary);
    window.addEventListener('languageChanged', updateSummary);
    updateSummary();
}
