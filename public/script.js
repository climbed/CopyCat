document.addEventListener("DOMContentLoaded", function () {
  const imageUrlInput = document.getElementById('search-bar');
  const searchButton = document.getElementById('search-button');

  // Handle search on button click
  searchButton.addEventListener('click', () => {
    const imageUrl = imageUrlInput.value.trim();
    if (!imageUrl) {
      alert('Please enter an image URL.');
      return;
    }
    fetchResults(imageUrl);
  });

  async function fetchResults(imageUrl) {
    const container = document.getElementById('results');
    container.innerHTML = '<p>Loading results...</p>'; // Show loading state

    try {
      const encodedUrl = encodeURIComponent(imageUrl);
      const response = await fetch(/API/search-results?url=${encodedUrl}`);


      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();

      if (data.visual_matches && data.visual_matches.length > 0) {
        const shoppingOptions = filterAndSortShoppingOptions(data.visual_matches);
        displayResults(shoppingOptions);
        checkDropshipping(shoppingOptions.length);
      } else {
        container.innerHTML = '<p>No matches found.</p>';
        checkDropshipping(0); // No matches found
      }
    } catch (error) {
      console.error("Error fetching results:", error);
      container.innerHTML = `<p>Error: ${error.message}</p>`;
    }
  }

  function filterAndSortShoppingOptions(results) {
    // Filter results to include only those with shopping-related attributes
    const shoppingOptions = results.filter(result => result.price && result.price.extracted_value);

    // Sort shopping options by price (assuming `price.extracted_value` is numeric)
    shoppingOptions.sort((a, b) => parseFloat(a.price.extracted_value) - parseFloat(b.price.extracted_value));

    return shoppingOptions;
  }

  function displayResults(results) {
    const container = document.getElementById('results');
    container.innerHTML = ''; // Clear previous results

    if (results.length === 0) {
      container.innerHTML = '<p>No shopping options found.</p>';
      return;
    }

    results.forEach(result => {
      const item = document.createElement('div');
      item.className = 'grid-item';

      const img = document.createElement('img');
      img.src = result.thumbnail;
      img.alt = result.title;

      const title = document.createElement('h3');
      title.textContent = result.title;

      const price = document.createElement('p');
      const currencySymbol = result.price?.currency || '$'; // Default to $ if no currency provided
      const formattedPrice = result.price?.extracted_value?.toFixed(2) || 'N/A'; // Format price or show N/A
      price.textContent = `Price: ${currencySymbol}${formattedPrice}`;

      const source = document.createElement('p');
      source.textContent = result.source || 'Unknown Source';

      const link = document.createElement('a');
      link.href = result.link;
      link.textContent = 'View Item';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      item.appendChild(img);
      item.appendChild(title);
      item.appendChild(price);
      item.appendChild(source);
      item.appendChild(link);
      container.appendChild(item);
    });
  }

  function checkDropshipping(resultCount) {
    const container = document.getElementById('results');
    const message = document.createElement('p');
    message.className = 'dropshipping-status';

    if (resultCount > 10) {
      message.textContent = "Dropshipped likely";
      message.style.color = "red";
    } else {
      message.textContent = "Dropshipped unlikely";
      message.style.color = "green";
    }

    // Remove previous status message if it exists
    const previousMessage = document.querySelector('.dropshipping-status');
    if (previousMessage) {
      previousMessage.remove();
    }

    container.prepend(message); // Add the status message above the results
  }
});

