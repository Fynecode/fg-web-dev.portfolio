import {
    ref,
    watch,
    onScopeDispose
} from "vue";

import type { Ref } from "vue";


export function useFilePreview(
    file: Ref<File | null>
) {

    const previewUrl = ref<string | null>(null);


    function revokePreview(): void {

        if (previewUrl.value) {

            URL.revokeObjectURL(previewUrl.value);

            previewUrl.value = null;

        }

    }


    watch(

        file,

        (selectedFile) => {

            revokePreview();


            if (selectedFile) {

                previewUrl.value =
                    URL.createObjectURL(selectedFile);

            }

        },

        {
            immediate: true
        }

    );


    onScopeDispose(revokePreview);


    return previewUrl;

}