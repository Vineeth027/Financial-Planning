import { LightningElement, api, wire, track } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';

import selectPlan from '@salesforce/apex/FinancialPlannerController.selectPlan';

import PLAN_NAME_FIELD from '@salesforce/schema/Financial_Plan__c.Name';
import PLAN_TYPE_FIELD from '@salesforce/schema/Financial_Plan__c.Plan_Type__c';
import ALLOCATIONS_FIELD from '@salesforce/schema/Financial_Plan__c.Allocations__c';
import EXPLANATION_FIELD from '@salesforce/schema/Financial_Plan__c.Explanation__c';
import EXPECTED_RETURN_FIELD from '@salesforce/schema/Financial_Plan__c.Expected_Return__c';
import IS_SELECTED_FIELD from '@salesforce/schema/Financial_Plan__c.Is_Selected__c';

const FIELDS_TO_QUERY = [
    PLAN_NAME_FIELD,
    PLAN_TYPE_FIELD,
    ALLOCATIONS_FIELD,
    EXPLANATION_FIELD,
    EXPECTED_RETURN_FIELD,
    IS_SELECTED_FIELD
];

export default class FinancePlanSelector extends LightningElement {
    @api planOneId;
    @api planTwoId;
    @track selectedPlanId;
    
    wiredPlanOneResult;
    wiredPlanTwoResult;

    @wire(getRecord, { recordId: '$planOneId', fields: FIELDS_TO_QUERY })
    wiredPlanOne(result) {
        this.wiredPlanOneResult = result;
        if (result.data) {
            if (getFieldValue(result.data, IS_SELECTED_FIELD)) {
                this.selectedPlanId = this.planOneId;
            }
        }
    }

    @wire(getRecord, { recordId: '$planTwoId', fields: FIELDS_TO_QUERY })
    wiredPlanTwo(result) {
        this.wiredPlanTwoResult = result;
        if (result.data) {
            if (getFieldValue(result.data, IS_SELECTED_FIELD)) {
                this.selectedPlanId = this.planTwoId;
            }
        }
    }

    // --- DYNAMIC GETTERS FOR UI ---
    
    get planOne() { return this.wiredPlanOneResult?.data; }
    get planTwo() { return this.wiredPlanTwoResult?.data; }

    // --- START: CORRECTIONS ---
    // NEW boolean getters to simplify the template logic
    get isPlanOneSelected() {
        return this.planOneId === this.selectedPlanId;
    }
    
    get isPlanTwoSelected() {
        return this.planTwoId === this.selectedPlanId;
    }

    // Getters for CSS now use the boolean getters above
    get cardClassOne() {
        return this.isPlanOneSelected ? 'plan-card slds-box selected-card' : 'plan-card slds-box';
    }

    get cardClassTwo() {
        return this.isPlanTwoSelected ? 'plan-card slds-box selected-card' : 'plan-card slds-box';
    }
    // --- END: CORRECTIONS ---
    
    handleSelect(event) {
        const clickedPlanId = event.currentTarget.dataset.id;
        this.selectedPlanId = clickedPlanId;

        selectPlan({
            selectedPlanId: clickedPlanId,
            planIds: [this.planOneId, this.planTwoId]
        })
        .then(() => {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Plan selection has been saved.',
                    variant: 'success',
                })
            );
            refreshApex(this.wiredPlanOneResult);
            refreshApex(this.wiredPlanTwoResult);
        })
        .catch(error => {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error Saving Selection',
                    message: error.body.message,
                    variant: 'error',
                })
            );
        });
    }

    // --- Getters for record data (no changes here) ---
    get planOneName() { return getFieldValue(this.planOne, PLAN_NAME_FIELD); }
    get planOneType() { return getFieldValue(this.planOne, PLAN_TYPE_FIELD); }
    get planOneAllocations() { return getFieldValue(this.planOne, ALLOCATIONS_FIELD); }
    get planOneExplanation() { return getFieldValue(this.planOne, EXPLANATION_FIELD); }
    get planOneExpectedReturn() { return getFieldValue(this.planOne, EXPECTED_RETURN_FIELD); }
    get planTwoName() { return getFieldValue(this.planTwo, PLAN_NAME_FIELD); }
    get planTwoType() { return getFieldValue(this.planTwo, PLAN_TYPE_FIELD); }
    get planTwoAllocations() { return getFieldValue(this.planTwo, ALLOCATIONS_FIELD); }
    get planTwoExplanation() { return getFieldValue(this.planTwo, EXPLANATION_FIELD); }
    get planTwoExpectedReturn() { return getFieldValue(this.planTwo, EXPECTED_RETURN_FIELD); }
}
