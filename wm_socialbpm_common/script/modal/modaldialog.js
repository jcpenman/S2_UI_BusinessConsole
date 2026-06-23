// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var ModalDialogDirective = Classes.extend({

	init : function(scope,element, attrs, controller, log,$compile) {
		/**Supported Attributes
		 * modal-id - The root id of the modal
		 * dialog-class
		 * content-class
		 * header-class
		 * header-text
		 * body-class
		 * footer-class
		 * footer-buttons-- ok,cancel
		 * footer-button-ok-id
		 * footer-button-ok-class
		 * footer-button-cancel-id
		 * footer-button-cancel-class
		 * footer-button-ok-callbak
		 * footer-button-cancel-callback
		 * */
		
		var rootElement = jQuery('<div></div>');
		rootElement.addClass("modal fade").attr("id",attrs["modalId"]);
		var dialogElement = jQuery('<div></div>').addClass("modal-dialog");
		var contentElement = jQuery('<div></div>').addClass("modal-content");
		var bodyElement = element.find(".modal-body").clone();
		
		//Header
		if(attrs["headerText"]){
			var headerElement = jQuery('<div></div>').addClass("modal-header bc-gray-bg bc-modal-header cus-modal-header");
			headerElement.text(attrs["headerText"]);
			contentElement.append(headerElement);
		}
		
		
		//Footer
		

		var footerElement = jQuery('<div></div>').addClass("modal-footer bc-gray-bg");
		
		var footerButtons = attrs["footerButtons"].split(",");
		var footerLabels = footerButtons;
		if( attrs["footerLabels"]){
			footerLabels = attrs["footerLabels"].split(",");
		}
		if(footerButtons.length == 2){
		if(footerButtons[0] || footerButtons[0]===""){
			var okButton = jQuery('<button></button>').addClass("bc-button")
			.attr("id",attrs["footerButtonOkId"])
			.attr("data-dismis","modal").text(footerButtons[0])
			
			if(!footerButtons[0] && footerLabels[0]){
				okButton.text("{{::" + footerLabels[0] + "}}")
				
			}
			
			if(attrs["footerButtonOkClass"]){
				okButton.addClass(attrs["footerButtonOkClass"]);
			}
			if(attrs["footerButtonOkCallback"]){
				okButton.attr("data-ng-click",attrs["footerButtonOkCallback"])
			}
			
			footerElement.append(okButton);
		}
		
		if(footerButtons[1] || footerButtons[1]===""){
			var cancelButton = jQuery('<button></button>').addClass("bc-button bc-button-link").attr("data-dismis","modal").text(footerButtons[1]);
			
			if(!footerButtons[1] && footerLabels[1]){
				cancelButton.text("{{::" + footerLabels[1] + "}}");
			}
			
			if(attrs["footerButtonCancelCallback"]){
				cancelButton.attr("data-ng-click",attrs["footerButtonCancelCallback"])
			}else{
				cancelButton.on('click',function(){
					jQuery("#"+attrs["modalId"]).modal('hide');
				});
			}
			if(attrs["footerButtonCancelId"]){
				cancelButton.attr("id",attrs["footerButtonCancelId"]);
			}
			footerElement.append(cancelButton);
		}
		}
		
		contentElement.append(bodyElement);
		contentElement.append(footerElement);
		dialogElement.append(contentElement);
		rootElement.append(dialogElement);
		element.parent().prepend($compile(rootElement)(scope));
		
	},
	
	/**
	 * Initialize listeners needs to be overrided by the subclass. Don't forget
	 * to call _super() to activate
	 */
	defineListeners : function() {
		this.$scope.$on('$destroy', this.destroy.bind(this));
	},

	/**
	 * Use this function to define all scope objects. Give a way to instantaly
	 * view whats available publicly on the scope.
	 */
	defineScope : function() {
		// OVERRIDE
	},

	/**
	 * Triggered when controller is about to be destroyed, clear all remaining
	 * values.
	 */
	destroy : function(event) {
		
	}
});
angular.module('SBPM.dialog',[])
.directive('sbpdialog',['$log','$compile',function ($log,$compile) {
	return {
		 restrict: 'E, A, C',
		 link: function ($scope, element, attrs, controller) {
			new ModalDialogDirective($scope,element, attrs, controller,$log,$compile);
		 }
	};
}]);
