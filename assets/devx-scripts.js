$(document).on('click','.dev_open_variant_selector', function() { 
  $(this).siblings('.dev_variant_combobox_open').toggleClass('show-options');
});


// Variant Selection.js
class variantSelection extends HTMLElement {
  constructor() {
    super();

    let pincode = localStorage.getItem("pincodeData");
    this.button = this.querySelector(".product-variant-selection");
    this.button.addEventListener("click", () => {
      if (
        JSON.parse(localStorage.getItem("checkWarehouse")) &&
        !this.button.classList.contains("fetched")
      ) {
        const getVariants = this.button
          .closest(".product-variants")
          .querySelectorAll(".product-variants__listitem");
        let productArray = new Array();
        let productEle = new Array();
        for (let item of getVariants) {
          item.classList.remove("is-disabled");
          productEle.push(item);
          let vardId = item.getAttribute("data-id");
          if (vardId) {
            productArray.push(vardId);
          }
        }
        this.button.classList.add("fetched");
        getwareHouseItems(
          productArray,
          productEle,
          pincode,
          false,
          false,
          true
        ); // Call Fetch function
      }
      this.variantDropDown(this.button);
    });
  }

  async updateAddtoCart(productHandle, variantId) {
    let url = `/products/${productHandle}?variant=${variantId}&section_id=product-add-to-cart`;
    const response = await fetch(url);
    const responseText = await response.text();
    const html = new DOMParser().parseFromString(responseText, "text/html");
    let addtoCart = html.querySelector("#shopify-section-product-add-to-cart");
    return addtoCart.innerHTML;
  }

  async variantDropDown(button) {
    const variantSelector = button.parentNode;
    const dropdownList = variantSelector.querySelector(
      ".dev_variant_combobox_open"
    );

    // // Hide previous Dropdown
    // if (!variantSelector.classList.contains("show-options")) {
    //   document.querySelectorAll(".dev_variant_combobox_open").forEach((each) => {
    //     each.classList.remove("show-options");
    //   });
    //   document.querySelectorAll(".product-variants").forEach((each) => {
    //     each.classList.remove("show-options");
    //   });
    // }

    // variantSelector.classList.toggle("show-options");
    // dropdownList.classList.toggle("show-options");

    // On Click Body close dropdown
    // window.onclick = (event) => {
    //   if (!event.target.closest(".product-variants")) {
    //     document.querySelectorAll(".dev_variant_combobox_open").forEach((e) => {
    //       e.classList.remove("show-options");
    //     });
    //     document
    //       .querySelectorAll(".product-variants")
    //       .forEach((each) => each.classList.remove("show-options"));
    //   }
    // };

    // VARIANTS ON CHANGE FUNCTION
    const variantItems = document.getElementsByClassName(
      "product-variants__listitem"
    );
    Array.from(variantItems).forEach((variantItem) => {
      variantItem.addEventListener("click", async () => {
        const variantListParent = variantItem.closest(
          ".product-variants__list"
        );
        Array.from(variantListParent.childNodes).forEach((child) => {
          if (child.nodeType === 1 && child.classList.contains("is-selected")) {
            child.classList.remove("is-selected");
          }
        });
        // Checking which variant is selected and change the variant price, discount percentage and product weight
        if (!variantItem.classList.contains("is-selected")) {
          variantItem.classList.add("is-selected");
          dropdownList.classList.remove("show-options");
          variantSelector.classList.remove("show-options");

          const variantId = variantItem.getAttribute("data-id");
          const variantTitle = variantItem.getAttribute("data-name");
          const variantPrice = variantItem.getAttribute("data-price");
          const variantComparePrice =
            variantItem.getAttribute("data-compareprice");
          const variantDiscount = variantItem.getAttribute("data-discount");
          const variantDiscountPercentage = variantItem.getAttribute(
            "data-discount-percentage"
          );
          const productHandle = variantItem.getAttribute("data-handle");
          const variantProductWrapper = variantItem.closest(".product-item");
          const variantMetafieldsSaving = variantItem.getAttribute(
            "data-metafield-saving"
          );
          const quickAddBtn = variantProductWrapper.querySelector(
            ".shopify-product-form input[name=id]"
          );
          const addtocartBtn =
            variantProductWrapper.querySelector("#AddToCart");

          if (quickAddBtn) {
            quickAddBtn.value = variantId;
          }
          // Change Variant Price
          variantProductWrapper.querySelector(
            ".product-item-meta__price-list-container .money"
          ).innerHTML = variantPrice;
          variantProductWrapper.querySelector(
            ".dev_change_prod_price_onvariantselection"
          ).innerHTML = variantPrice;
          const comparePriceWrapper = variantProductWrapper.querySelector(
            ".product-item-meta__price-list-container .price--compare .money"
          )
          if (comparePriceWrapper){
            comparePriceWrapper.innerHTML = variantComparePrice;
          }
          // Change Variant Title
          variantProductWrapper.querySelector(
            ".selected-variant-pack"
          ).innerHTML = variantTitle;
          // Set Active Variant ID
          variantProductWrapper
            .querySelector(".product-item__info")
            .setAttribute("variant-id", variantId);
          // Change Discount Percentages
          if (variantMetafieldsSaving) {
            let savings = parseInt(
              variantMetafieldsSaving.replace(/[^\d]/g, "")
            );
            let price = parseInt(variantPrice.replace(/[^\d]/g, ""));
            let costPrice = savings + price;
            let discountPercentage = Math.round((savings / costPrice) * 100);
            variantProductWrapper.querySelector(
              ".product-item .product-item__image-wrapper .new-collection-main__discount .discount"
            ).innerHTML = discountPercentage;
            let discountPercentageContainer =
              variantProductWrapper.querySelector(
                ".product-item .product-item__image-wrapper .new-collection-main__discount"
              );
            variantProductWrapper
              .querySelector(
                ".product-item .product-item__image-wrapper .new-collection-main__discount"
              )
              .classList.remove("hidden");
          } else {
            if (variantDiscountPercentage == "0") {
              variantProductWrapper
                .querySelector(
                  ".product-item .product-item__image-wrapper .new-collection-main__discount"
                )
                .classList.add("hidden");
            } else {
              variantProductWrapper
                .querySelector(
                  ".product-item .product-item__image-wrapper .new-collection-main__discount"
                )
                .classList.remove("hidden");
              variantProductWrapper.querySelector(
                ".product-item .product-item__image-wrapper .new-collection-main__discount .discount"
              ).innerHTML = variantDiscountPercentage;
            }
          }

          // Change Discount
          if (variantMetafieldsSaving) {
            variantProductWrapper.querySelector(
              ".product-item .product-form__saving-amount .product-form__amount"
            ).innerHTML = "₹" + variantMetafieldsSaving;
            variantProductWrapper
              .querySelector(".product-item .product-form__saving-amount")
              .classList.remove("hidden");
          } else {
            if (variantDiscount == "₹0") {
              variantProductWrapper
                .querySelector(".product-item .product-form__saving-amount")
                .classList.add("hidden");
            } else {
              variantProductWrapper
                .querySelector(".product-item .product-form__saving-amount")
                .classList.remove("hidden");
              variantProductWrapper.querySelector(
                ".product-item .product-form__saving-amount .product-form__amount"
              ).innerHTML = variantDiscount;
            }
          }
          // Change add to cart button
          try {
            const addtoCartHTML = await this.updateAddtoCart(
              productHandle,
              variantId
            );
            variantProductWrapper.querySelector(
              ".product-form__buy-buttons"
            ).innerHTML = addtoCartHTML;
            this.hasUpdatedAddToCart = true;
          } catch (error) {
            console.error("Error updating Add to Cart button:", error);
          }

          let pincode = localStorage.getItem("pincodeData");
          if (
            pincode &&
            JSON.parse(localStorage.getItem("variantFetchId")) !== variantId
          ) {
            getwareHouseItems(
              variantId,
              variantItem.closest(".product-item"),
              pincode,
              false,
              true
            );
            localStorage.setItem("variantFetchId", variantId);
          }
        }
      });
    });
  }
}

customElements.define("variant-selection", variantSelection);


