
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('SBPM.resetlandingpage',['BC.PartialsLoaderService']).directive('resetlandingpage',['PartialsLoaderService',function(PartialsLoaderService){
	return{
		 restrict: 'E, A, C',
		 link: function(scope, element, attrs, controller){
			 var selfScope = scope;
			 var partialsLoaderService = PartialsLoaderService;
			 
 			 element.closest("#resetMainID").find("#resetLandingPageButton").unbind("click").click(function(){	
 				var selfScope = this;
 				var selectedKeys = [];
				element.find(":checkbox:checked").each(function(){
						if(jQuery(this).attr("elementval")){
							selectedKeys.push(jQuery(this).attr("elementval"));
						}
				});
				if(selectedKeys.length > 0){					
					selfScope.updateAssignedAppSpaces(selectedKeys);
				}
				
			 }.bind(selfScope));

			 
		 }
	}
}]);