import { useNavigate, useParams } from 'react-router-dom';

/**
 * Handle form submission using query and mutation results owned by each page.
 * Call the feature data hooks unconditionally before invoking this hook.
 */
export function useEntityForm({
    entityQuery,
    createMutation,
    updateMutation,
    redirectPath,
    idParam = 'id',
}) {
    const { [idParam]: entityId } = useParams();
    const navigate = useNavigate();
    const isEditMode = Boolean(entityId);
    const isSubmitting = createMutation.isPending || Boolean(updateMutation?.isPending);

    const onSubmit = async (formData) => {
        if (isEditMode) {
            if (!updateMutation) throw new Error('Edit operation is not available');
            await updateMutation.mutateAsync({ id: entityId, updates: formData });
        } else {
            await createMutation.mutateAsync(formData);
        }
        navigate(redirectPath);
    };

    return {
        isEditMode,
        entityId,
        entityData: entityQuery?.data,
        isFetching: isEditMode && Boolean(entityQuery?.isLoading),
        isSubmitting,
        fetchError: isEditMode ? entityQuery?.error : null,
        onSubmit,
    };
}
