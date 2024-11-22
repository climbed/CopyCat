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
      const response = await fetch(`/api/search-results?url=${encodedUrl}`);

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
    const shoppingOptions = results.filter(result => result.price && result.source);

    // Sort shopping options by price (assuming `price` is numeric)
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
      price.textContent = `Price: ${result.price.extracted_value} ${result.price.currency}`;

      const source = document.createElement('p');
      source.textContent = result.source;

      const type = document.createElement('p');
      type.style.fontSize = '12px';
      type.style.color = '#888';
      type.textContent = result.source.includes("dhGate") || result.source.includes("aliexpress") || result.source.includes("Alibaba") ? 'Wholesale' : 'Shopping';

      item.appendChild(img);
      item.appendChild(title);
      item.appendChild(price);
      item.appendChild(source);
      item.appendChild(type);
      container.appendChild(item);
    });
  }

  function checkDropshipping(resultCount) {
    const container = document.getElementById('results');
    const message = document.createElement('p');
    message.className = 'dropshipping-status';

    if (resultCount > 5) {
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
