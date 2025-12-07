
import BasePage from './base.page.js';
import { expect } from "chai";

class SearchPage extends BasePage {

    // Arama input
    get searchInput() {
        return $('id:trendyol.com:id/edittext_search_view');
    }
    // Nutella marka önerisi
    get nutellaBrandSuggestion() {
        return $("(//android.widget.TextView[@text='Nutella']/parent::android.view.ViewGroup)[1]");
    }
    // Ürün isimleri
    get productNames() {
        return $$("//android.widget.TextView[@resource-id='trendyol.com:id/textview_title_product']");
    }
    // Ürün fiyatları
    get productPrices() {
        return $$("//android.widget.TextView[@resource-id='trendyol.com:id/textViewNewDiscountedPrice']");
    }
    // Ürün kartları
    get productListItems() {
        return $$("//android.view.ViewGroup[@resource-id='trendyol.com:id/constraintLayout']");
    }


    // popupları kapama
    async closeSortAndFilterPopup() {
        const selectors = [
            'id:trendyol.com:id/imageViewTooltipClose',
            'id:trendyol.com:id/imageViewClose',
            "//android.widget.ImageView[contains(@resource-id,'close')]",
            "//android.widget.ImageView[contains(@content-desc,'close')]"
        ];

        for (let sel of selectors) {
            try {
                const el = await $(sel);
                if (await el.isDisplayed()) {
                    await el.click();
                    await browser.pause(500);
                    return true;
                }
            } catch {}
        }

        return false;
    }


    // arama
    async searchForProduct(keyword) {
        await this.waitForElement(this.searchInput);      
        await this.closeSortAndFilterPopup();
        await this.searchInput.setValue(keyword);
        await this.nutellaBrandSuggestion.waitForDisplayed({
            timeout: 7000,
            timeoutMsg: "Nutella marka önerisi görüntülenmedi!"
        });
        await this.nutellaBrandSuggestion.click();
        await browser.pause(1000);
        await this.closeSortAndFilterPopup();
    }


    //  Ürün isimlerini doğrula
    async verifyAllProductNames(keyword) {

        await this.closeSortAndFilterPopup();

        await browser.waitUntil(
            async () => (await this.productNames).length > 0,
            {
                timeout: 15000,
                timeoutMsg: "Arama sonuçlarında ürün bulunamadı!"
            }
        );

        const names = [];

        for (let el of await this.productNames) {
            const text = (await el.getText()).toLowerCase();
            names.push(text);
        }

        names.forEach(name => {
            expect(name).to.include(keyword.toLowerCase());
        });
    }


    //  2. ürünü seç + fiyatı kaydet
    async selectSecondProductAndCapturePrice() {

        await this.closeSortAndFilterPopup();

        await browser.waitUntil(
            async () => (await this.productListItems).length >= 2,
            {
                timeout: 15000,
                timeoutMsg: "Listede 2. ürün bulunamadı!"
            }
        );

        let priceText = await this.productPrices[1].getText();
        priceText = priceText.replace(/[^\d.,]/g, "").replace(",", ".");
        const price = parseFloat(priceText);

        await this.productListItems[1].click();

        return price;
    }
}

export default new SearchPage();
