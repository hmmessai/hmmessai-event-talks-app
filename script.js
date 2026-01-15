document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('category-search');
    const scheduleContainer = document.getElementById('schedule-container');

    searchInput.addEventListener('keyup', (event) => {
        const searchTerm = event.target.value.toLowerCase();
        const scheduleItems = scheduleContainer.querySelectorAll('.schedule-item:not(.break)');

        scheduleItems.forEach(item => {
            const categoriesElement = item.querySelector('.categories');
            if (categoriesElement) {
                const categories = categoriesElement.textContent.toLowerCase();
                if (categories.includes(searchTerm)) {
                    item.classList.remove('hidden');
                } else {
                    item.classList.add('hidden');
                }
            }
        });
    });
});